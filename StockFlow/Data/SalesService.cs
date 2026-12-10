using System;
using System.Collections.Generic;
using System.Data;
using System.Data.Entity;
using System.Linq;
using StockFlow.Models;
using StockFlow.ViewModels;

namespace StockFlow.Data
{
    public class SaleValidationError
    {
        public string FieldKey { get; set; }
        public string Message { get; set; }
    }

    public class SaleProcessingResult
    {
        public bool Success { get; set; }
        public Sale Sale { get; set; }
        public List<SaleValidationError> Errors { get; set; } = new List<SaleValidationError>();

        public static SaleProcessingResult Succeeded(Sale sale) => new SaleProcessingResult
        {
            Success = true,
            Sale = sale
        };

        public static SaleProcessingResult Failed(string fieldKey, string message)
        {
            var result = new SaleProcessingResult { Success = false };
            result.Errors.Add(new SaleValidationError { FieldKey = fieldKey ?? string.Empty, Message = message });
            return result;
        }
    }

    public class SalesService
    {
        private readonly StockFlowDbContext _context;

        public SalesService(StockFlowDbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public static IQueryable<Sale> FilterByDateRange(IQueryable<Sale> query, DateTime? startDate, DateTime? endDate)
        {
            if (startDate.HasValue)
            {
                var start = startDate.Value.Date;
                query = query.Where(s => s.SaleDate >= start);
            }

            if (endDate.HasValue)
            {
                var endExclusive = endDate.Value.Date.AddDays(1);
                query = query.Where(s => s.SaleDate < endExclusive);
            }

            return query;
        }

        public List<SaleProductOptionViewModel> GetAvailableProductOptions()
        {
            return _context.Products
                .OrderBy(p => p.ProductName)
                .Select(p => new SaleProductOptionViewModel
                {
                    ProductId = p.ProductId,
                    ProductName = p.ProductName,
                    SKU = p.SKU,
                    Category = p.Category,
                    UnitPrice = p.UnitPrice,
                    StockQuantity = p.StockQuantity,
                    ReorderLevel = p.ReorderLevel
                })
                .ToList();
        }

        public SaleProcessingResult ProcessSale(SaleViewModel model, Action onBeforeCommit = null)
        {
            var errors = new List<SaleValidationError>();

            if (model == null)
            {
                return SaleProcessingResult.Failed(string.Empty, "Sale payload cannot be empty.");
            }

            var customerName = (model.CustomerName ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(customerName))
            {
                errors.Add(new SaleValidationError { FieldKey = "CustomerName", Message = "Customer name is required." });
            }

            if (model.Discount < 0)
            {
                errors.Add(new SaleValidationError { FieldKey = "Discount", Message = "Discount cannot be negative." });
            }

            if (model.Tax < 0)
            {
                errors.Add(new SaleValidationError { FieldKey = "Tax", Message = "Tax cannot be negative." });
            }

            var submittedItems = model.Items?
                .Where(i => i != null && (i.ProductId > 0 || i.Quantity != 0))
                .ToList() ?? new List<SaleItemViewModel>();

            if (submittedItems.Count == 0)
            {
                errors.Add(new SaleValidationError { FieldKey = string.Empty, Message = "Please add at least one product to the sale." });
            }

            foreach (var item in submittedItems)
            {
                if (item.ProductId <= 0)
                {
                    errors.Add(new SaleValidationError { FieldKey = string.Empty, Message = "All sale lines must have a valid product selected." });
                }

                if (item.Quantity <= 0)
                {
                    errors.Add(new SaleValidationError { FieldKey = string.Empty, Message = "Item quantity must be at least 1 (negative or zero quantities are not allowed)." });
                }
            }

            if (errors.Count > 0)
            {
                return new SaleProcessingResult { Success = false, Errors = errors };
            }

            // Consolidate duplicate product entries by summing quantities per ProductId
            var consolidatedItems = submittedItems
                .GroupBy(i => i.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    Quantity = g.Sum(x => x.Quantity)
                })
                .ToList();

            var productIds = consolidatedItems.Select(x => x.ProductId).ToList();

            using (var transaction = _context.Database.BeginTransaction(IsolationLevel.Serializable))
            {
                try
                {
                    var productsById = _context.Products
                        .Where(p => productIds.Contains(p.ProductId))
                        .ToDictionary(p => p.ProductId);

                    foreach (var line in consolidatedItems)
                    {
                        if (!productsById.TryGetValue(line.ProductId, out var product))
                        {
                            errors.Add(new SaleValidationError
                            {
                                FieldKey = string.Empty,
                                Message = $"Selected product (ID: {line.ProductId}) could not be found."
                            });
                            continue;
                        }

                        if (product.StockQuantity <= 0)
                        {
                            errors.Add(new SaleValidationError
                            {
                                FieldKey = string.Empty,
                                Message = $"'{product.ProductName}' (SKU: {product.SKU}) is currently out of stock."
                            });
                        }
                        else if (line.Quantity > product.StockQuantity)
                        {
                            errors.Add(new SaleValidationError
                            {
                                FieldKey = string.Empty,
                                Message = $"Insufficient stock for '{product.ProductName}' (SKU: {product.SKU}). Requested: {line.Quantity}, Available: {product.StockQuantity}."
                            });
                        }
                    }

                    if (errors.Count > 0)
                    {
                        transaction.Rollback();
                        return new SaleProcessingResult { Success = false, Errors = errors };
                    }

                    decimal subTotal = 0m;
                    var saleItems = new List<SaleItem>();
                    var stockDeductions = new List<(Product Product, int Quantity)>();
                    var now = DateTime.Now;

                    foreach (var line in consolidatedItems)
                    {
                        var product = productsById[line.ProductId];

                        // Always source pricing from SQL Server, never trusting client-submitted prices or totals
                        var unitPrice = product.UnitPrice;
                        var lineTotal = Math.Round(unitPrice * line.Quantity, 2, MidpointRounding.AwayFromZero);

                        subTotal += lineTotal;

                        saleItems.Add(new SaleItem
                        {
                            ProductId = product.ProductId,
                            Quantity = line.Quantity,
                            UnitPrice = unitPrice,
                            TotalPrice = lineTotal
                        });

                        stockDeductions.Add((product, line.Quantity));
                    }

                    subTotal = Math.Round(subTotal, 2, MidpointRounding.AwayFromZero);
                    var discount = Math.Round(model.Discount, 2, MidpointRounding.AwayFromZero);
                    var tax = Math.Round(model.Tax, 2, MidpointRounding.AwayFromZero);

                    if (discount > subTotal)
                    {
                        transaction.Rollback();
                        return SaleProcessingResult.Failed("Discount", $"Discount ({discount:C2}) cannot exceed the subtotal ({subTotal:C2}).");
                    }

                    foreach (var deduction in stockDeductions)
                    {
                        deduction.Product.StockQuantity -= deduction.Quantity;
                        deduction.Product.UpdatedAt = now;
                    }

                    var grandTotal = Math.Round(subTotal - discount + tax, 2, MidpointRounding.AwayFromZero);
                    var saleDate = model.SaleDate == default(DateTime) ? now : model.SaleDate;
                    var invoiceNumber = GenerateUniqueInvoiceNumber(saleDate);

                    var sale = new Sale
                    {
                        InvoiceNumber = invoiceNumber,
                        CustomerName = customerName,
                        SaleDate = saleDate,
                        SubTotal = subTotal,
                        Discount = discount,
                        Tax = tax,
                        GrandTotal = grandTotal,
                        PaymentMethod = string.IsNullOrWhiteSpace(model.PaymentMethod) ? "Credit Card" : model.PaymentMethod.Trim(),
                        PaymentStatus = string.IsNullOrWhiteSpace(model.PaymentStatus) ? "Paid" : model.PaymentStatus.Trim(),
                        SaleItems = saleItems
                    };

                    _context.Sales.Add(sale);
                    _context.SaveChanges();

                    onBeforeCommit?.Invoke();

                    transaction.Commit();

                    return SaleProcessingResult.Succeeded(sale);
                }
                catch (Exception ex)
                {
                    try
                    {
                        transaction.Rollback();
                    }
                    catch
                    {
                        // Ignore rollback errors if transaction is already closed
                    }

                    ResetChangeTracker();
                    return SaleProcessingResult.Failed(string.Empty, "Failed to process sale transaction. All inventory changes have been rolled back. Details: " + ex.Message);
                }
            }
        }

        private void ResetChangeTracker()
        {
            foreach (var entry in _context.ChangeTracker.Entries().ToList())
            {
                if (entry.State == EntityState.Added)
                {
                    entry.State = EntityState.Detached;
                }
                else if (entry.State == EntityState.Modified || entry.State == EntityState.Deleted)
                {
                    entry.Reload();
                }
            }
        }

        private string GenerateUniqueInvoiceNumber(DateTime saleDate)
        {
            var datePrefix = $"INV-{saleDate:yyyyMMdd}-";
            var existingTodayCount = _context.Sales.Count(s => s.InvoiceNumber.StartsWith(datePrefix));
            var sequence = existingTodayCount + 1;

            string candidate;
            do
            {
                candidate = $"{datePrefix}{sequence:D4}";
                sequence++;
            }
            while (_context.Sales.Any(s => s.InvoiceNumber == candidate));

            return candidate;
        }
    }
}

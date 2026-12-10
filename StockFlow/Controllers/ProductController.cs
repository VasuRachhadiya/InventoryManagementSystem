using System;
using System.Data.Entity;
using System.Data.Entity.Infrastructure;
using System.Linq;
using System.Net;
using System.Web.Mvc;
using StockFlow.Data;
using StockFlow.Models;
using StockFlow.ViewModels;

namespace StockFlow.Controllers
{
    public class ProductController : Controller
    {
        private readonly StockFlowDbContext _context;

        public ProductController()
            : this(new StockFlowDbContext())
        {
        }

        public ProductController(StockFlowDbContext context)
        {
            _context = context;
        }

        // GET: Product
        public ActionResult Index(string search = null, string category = null, string stockFilter = null)
        {
            var query = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(p => p.ProductName.Contains(term) || p.SKU.Contains(term));
            }

            if (!string.IsNullOrWhiteSpace(category))
            {
                var cat = category.Trim();
                query = query.Where(p => p.Category == cat);
            }

            if (!string.IsNullOrWhiteSpace(stockFilter))
            {
                switch (stockFilter.Trim().ToLowerInvariant())
                {
                    case "low":
                        query = query.Where(p => p.StockQuantity > 0 && p.StockQuantity <= p.ReorderLevel);
                        break;
                    case "out":
                        query = query.Where(p => p.StockQuantity <= 0);
                        break;
                    case "alert":
                        query = query.Where(p => p.StockQuantity <= p.ReorderLevel);
                        break;
                    case "healthy":
                        query = query.Where(p => p.StockQuantity > p.ReorderLevel);
                        break;
                }
            }

            var allProducts = _context.Products.ToList();
            var filteredProducts = query
                .OrderBy(p => p.StockQuantity <= p.ReorderLevel ? 0 : 1)
                .ThenBy(p => p.ProductName)
                .ToList();

            var viewModel = new ProductIndexViewModel
            {
                Search = search,
                Category = category,
                StockFilter = stockFilter,
                Categories = allProducts
                    .Select(p => p.Category)
                    .Distinct()
                    .OrderBy(c => c)
                    .ToList(),
                Products = filteredProducts,
                TotalProductsCount = allProducts.Count,
                LowStockCount = allProducts.Count(p => p.StockQuantity <= p.ReorderLevel),
                OutOfStockCount = allProducts.Count(p => p.StockQuantity <= 0),
                TotalInventoryValue = allProducts.Sum(p => p.UnitPrice * p.StockQuantity)
            };

            return View(viewModel);
        }

        // GET: Product/Details/5
        public ActionResult Details(int? id)
        {
            if (id == null)
            {
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);
            }

            var product = _context.Products.Find(id.Value);
            if (product == null)
            {
                return HttpNotFound();
            }

            var recentSales = (from si in _context.SaleItems
                               join s in _context.Sales on si.SaleId equals s.SaleId
                               where si.ProductId == id.Value
                               orderby s.SaleDate descending, s.SaleId descending
                               select new SaleSummaryItemViewModel
                               {
                                   SaleId = s.SaleId,
                                   InvoiceNumber = s.InvoiceNumber,
                                   CustomerName = s.CustomerName,
                                   SaleDate = s.SaleDate,
                                   ProductName = product.ProductName,
                                   SKU = product.SKU,
                                   Quantity = si.Quantity,
                                   UnitPrice = si.UnitPrice,
                                   TotalPrice = si.TotalPrice
                               })
                               .Take(10)
                               .ToList();

            var totals = _context.SaleItems
                .Where(si => si.ProductId == id.Value)
                .GroupBy(si => si.ProductId)
                .Select(g => new
                {
                    Units = g.Sum(x => x.Quantity),
                    Revenue = g.Sum(x => x.TotalPrice),
                    Orders = g.Select(x => x.SaleId).Distinct().Count()
                })
                .FirstOrDefault();

            var viewModel = new ProductDetailsViewModel
            {
                Product = product,
                TotalUnitsSold = totals?.Units ?? 0,
                TotalRevenueGenerated = totals?.Revenue ?? 0m,
                OrderCount = totals?.Orders ?? 0,
                RecentSales = recentSales
            };

            return View(viewModel);
        }

        // GET: Product/Create
        public ActionResult Create()
        {
            return View(new Product
            {
                ReorderLevel = 5,
                StockQuantity = 0
            });
        }

        // POST: Product/Create
        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Create([Bind(Include = "ProductName,SKU,Description,Category,UnitPrice,StockQuantity,ReorderLevel")] Product product)
        {
            product.SKU = (product.SKU ?? string.Empty).Trim().ToUpperInvariant();
            product.ProductName = (product.ProductName ?? string.Empty).Trim();
            product.Category = (product.Category ?? string.Empty).Trim();
            product.Description = product.Description?.Trim();

            if (!string.IsNullOrEmpty(product.SKU) &&
                _context.Products.Any(p => p.SKU.ToUpper() == product.SKU))
            {
                ModelState.AddModelError("SKU", $"A product with SKU '{product.SKU}' already exists. SKU must be unique.");
            }

            if (ModelState.IsValid)
            {
                try
                {
                    var now = DateTime.Now;
                    product.CreatedAt = now;
                    product.UpdatedAt = now;

                    _context.Products.Add(product);
                    _context.SaveChanges();

                    TempData["SuccessMessage"] = $"Product '{product.ProductName}' ({product.SKU}) was added to inventory.";
                    return RedirectToAction("Index");
                }
                catch (DbUpdateException)
                {
                    ModelState.AddModelError("SKU", $"SKU '{product.SKU}' already exists in the database.");
                }
            }

            return View(product);
        }

        // GET: Product/Edit/5
        public ActionResult Edit(int? id)
        {
            if (id == null)
            {
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);
            }

            var product = _context.Products.Find(id.Value);
            if (product == null)
            {
                return HttpNotFound();
            }

            return View(product);
        }

        // POST: Product/Edit/5
        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Edit([Bind(Include = "ProductId,ProductName,SKU,Description,Category,UnitPrice,StockQuantity,ReorderLevel")] Product product)
        {
            var existing = _context.Products.Find(product.ProductId);
            if (existing == null)
            {
                return HttpNotFound();
            }

            var normalizedSku = (product.SKU ?? string.Empty).Trim().ToUpperInvariant();
            if (!string.IsNullOrEmpty(normalizedSku) &&
                _context.Products.Any(p => p.ProductId != product.ProductId && p.SKU.ToUpper() == normalizedSku))
            {
                ModelState.AddModelError("SKU", $"Another product already uses SKU '{normalizedSku}'. SKU must be unique.");
            }

            if (ModelState.IsValid)
            {
                try
                {
                    existing.ProductName = (product.ProductName ?? string.Empty).Trim();
                    existing.SKU = normalizedSku;
                    existing.Description = product.Description?.Trim();
                    existing.Category = (product.Category ?? string.Empty).Trim();
                    existing.UnitPrice = product.UnitPrice;
                    existing.StockQuantity = product.StockQuantity;
                    existing.ReorderLevel = product.ReorderLevel;
                    existing.UpdatedAt = DateTime.Now;

                    _context.Entry(existing).State = EntityState.Modified;
                    _context.SaveChanges();

                    TempData["SuccessMessage"] = $"Product '{existing.ProductName}' ({existing.SKU}) was updated.";
                    return RedirectToAction("Index");
                }
                catch (DbUpdateException)
                {
                    ModelState.AddModelError("SKU", $"SKU '{normalizedSku}' conflicts with an existing product.");
                }
            }

            product.CreatedAt = existing.CreatedAt;
            product.UpdatedAt = existing.UpdatedAt;
            return View(product);
        }

        // GET: Product/Delete/5
        public ActionResult Delete(int? id)
        {
            if (id == null)
            {
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);
            }

            var product = _context.Products.Find(id.Value);
            if (product == null)
            {
                return HttpNotFound();
            }

            ViewBag.HasSalesHistory = _context.SaleItems.Any(si => si.ProductId == id.Value);
            ViewBag.SaleReferenceCount = _context.SaleItems.Count(si => si.ProductId == id.Value);
            return View(product);
        }

        // POST: Product/Delete/5
        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public ActionResult DeleteConfirmed(int id)
        {
            var product = _context.Products.Find(id);
            if (product == null)
            {
                return HttpNotFound();
            }

            var hasSalesHistory = _context.SaleItems.Any(si => si.ProductId == id);
            if (hasSalesHistory)
            {
                TempData["ErrorMessage"] = $"Cannot delete '{product.ProductName}' ({product.SKU}) because it appears in existing sales invoices. Preserve historical sales integrity or adjust stock to 0 instead.";
                return RedirectToAction("Details", new { id = id });
            }

            try
            {
                _context.Products.Remove(product);
                _context.SaveChanges();
                TempData["SuccessMessage"] = $"Product '{product.ProductName}' ({product.SKU}) was deleted.";
            }
            catch (Exception ex)
            {
                TempData["ErrorMessage"] = "Unable to delete product: " + ex.Message;
            }

            return RedirectToAction("Index");
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                _context.Dispose();
            }
            base.Dispose(disposing);
        }
    }
}

using System;
using System.Data.Entity;
using System.Linq;
using System.Web.Mvc;
using StockFlow.Data;
using StockFlow.ViewModels;

namespace StockFlow.Controllers
{
    public class ReportsController : Controller
    {
        private readonly StockFlowDbContext _context;

        public ReportsController()
            : this(new StockFlowDbContext())
        {
        }

        public ReportsController(StockFlowDbContext context)
        {
            _context = context;
        }

        // GET: Reports
        public ActionResult Index()
        {
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);

            var totalRevenue = _context.Sales.Sum(s => (decimal?)s.GrandTotal) ?? 0m;
            var totalTransactions = _context.Sales.Count();
            var totalUnitsSold = _context.SaleItems.Sum(si => (int?)si.Quantity) ?? 0;

            var recentDaily = _context.Sales
                .GroupBy(s => DbFunctions.TruncateTime(s.SaleDate))
                .Select(g => new DailyRevenueViewModel
                {
                    SaleDate = g.Key.Value,
                    TotalTransactions = g.Count(),
                    TotalItemsSold = g.SelectMany(s => s.SaleItems).Sum(si => (int?)si.Quantity) ?? 0,
                    TotalRevenue = g.Sum(s => s.GrandTotal),
                    AverageTransactionValue = g.Average(s => s.GrandTotal)
                })
                .OrderByDescending(d => d.SaleDate)
                .Take(7)
                .ToList();

            var topProducts = (from si in _context.SaleItems
                               join p in _context.Products on si.ProductId equals p.ProductId
                               group si by new
                               {
                                   p.ProductId,
                                   p.ProductName,
                                   p.SKU,
                                   p.Category,
                                   p.StockQuantity
                               }
                               into g
                               select new ProductSalesViewModel
                               {
                                   ProductId = g.Key.ProductId,
                                   ProductName = g.Key.ProductName,
                                   SKU = g.Key.SKU,
                                   Category = g.Key.Category,
                                   CurrentStock = g.Key.StockQuantity,
                                   TotalQuantitySold = g.Sum(x => x.Quantity),
                                   TotalRevenueGenerated = g.Sum(x => x.TotalPrice),
                                   TransactionCount = g.Select(x => x.SaleId).Distinct().Count()
                               })
                               .OrderByDescending(x => x.TotalRevenueGenerated)
                               .Take(5)
                               .ToList();

            var top = topProducts.FirstOrDefault();

            var viewModel = new ReportsIndexViewModel
            {
                TotalRevenue = totalRevenue,
                TotalTransactions = totalTransactions,
                TotalUnitsSold = totalUnitsSold,
                AverageOrderValue = totalTransactions > 0 ? Math.Round(totalRevenue / totalTransactions, 2, MidpointRounding.AwayFromZero) : 0m,
                TodaysRevenue = _context.Sales
                    .Where(s => s.SaleDate >= today && s.SaleDate < tomorrow)
                    .Sum(s => (decimal?)s.GrandTotal) ?? 0m,
                TopProductName = top?.ProductName ?? "N/A",
                TopProductUnits = top?.TotalQuantitySold ?? 0,
                RecentDailyRevenue = recentDaily,
                TopProducts = topProducts
            };

            return View(viewModel);
        }

        // GET: Reports/DailyRevenue
        public ActionResult DailyRevenue(DateTime? startDate = null, DateTime? endDate = null)
        {
            var salesQuery = SalesService.FilterByDateRange(_context.Sales, startDate, endDate);

            var rows = salesQuery
                .GroupBy(s => DbFunctions.TruncateTime(s.SaleDate))
                .Select(g => new DailyRevenueViewModel
                {
                    SaleDate = g.Key.Value,
                    TotalTransactions = g.Count(),
                    TotalItemsSold = g.SelectMany(s => s.SaleItems).Sum(si => (int?)si.Quantity) ?? 0,
                    TotalRevenue = g.Sum(s => s.GrandTotal),
                    AverageTransactionValue = g.Average(s => s.GrandTotal)
                })
                .OrderByDescending(r => r.SaleDate)
                .ToList();

            var totalRevenue = rows.Sum(r => r.TotalRevenue);
            var totalTransactions = rows.Sum(r => r.TotalTransactions);

            var viewModel = new DailyRevenueReportViewModel
            {
                StartDate = startDate,
                EndDate = endDate,
                Rows = rows,
                TotalRevenue = totalRevenue,
                TotalTransactions = totalTransactions,
                TotalItemsSold = rows.Sum(r => r.TotalItemsSold),
                OverallAverageTransaction = totalTransactions > 0
                    ? Math.Round(totalRevenue / totalTransactions, 2, MidpointRounding.AwayFromZero)
                    : 0m
            };

            return View(viewModel);
        }

        // GET: Reports/SalesSummary
        public ActionResult SalesSummary(string search = null, DateTime? startDate = null, DateTime? endDate = null)
        {
            var salesQuery = SalesService.FilterByDateRange(_context.Sales, startDate, endDate);

            var query = from si in _context.SaleItems
                        join s in salesQuery on si.SaleId equals s.SaleId
                        join p in _context.Products on si.ProductId equals p.ProductId
                        select new SaleSummaryItemViewModel
                        {
                            SaleId = s.SaleId,
                            InvoiceNumber = s.InvoiceNumber,
                            CustomerName = s.CustomerName,
                            SaleDate = s.SaleDate,
                            ProductName = p.ProductName,
                            SKU = p.SKU,
                            Quantity = si.Quantity,
                            UnitPrice = si.UnitPrice,
                            TotalPrice = si.TotalPrice
                        };

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(x =>
                    x.InvoiceNumber.Contains(term) ||
                    x.CustomerName.Contains(term) ||
                    x.ProductName.Contains(term) ||
                    x.SKU.Contains(term));
            }

            var items = query
                .OrderByDescending(x => x.SaleDate)
                .ThenByDescending(x => x.SaleId)
                .ThenBy(x => x.ProductName)
                .ToList();

            var viewModel = new SalesSummaryReportViewModel
            {
                Search = search,
                StartDate = startDate,
                EndDate = endDate,
                Items = items,
                TotalUnits = items.Sum(i => i.Quantity),
                TotalLineRevenue = items.Sum(i => i.TotalPrice)
            };

            return View(viewModel);
        }

        // GET: Reports/ProductSales
        public ActionResult ProductSales(DateTime? startDate = null, DateTime? endDate = null, string category = null)
        {
            var salesQuery = SalesService.FilterByDateRange(_context.Sales, startDate, endDate);

            var joinedQuery = from si in _context.SaleItems
                              join s in salesQuery on si.SaleId equals s.SaleId
                              join p in _context.Products on si.ProductId equals p.ProductId
                              select new { si, s, p };

            if (!string.IsNullOrWhiteSpace(category))
            {
                var cat = category.Trim();
                joinedQuery = joinedQuery.Where(x => x.p.Category == cat);
            }

            var rows = joinedQuery
                .GroupBy(x => new
                {
                    x.p.ProductId,
                    x.p.ProductName,
                    x.p.SKU,
                    x.p.Category,
                    x.p.StockQuantity
                })
                .Select(g => new ProductSalesViewModel
                {
                    ProductId = g.Key.ProductId,
                    ProductName = g.Key.ProductName,
                    SKU = g.Key.SKU,
                    Category = g.Key.Category,
                    CurrentStock = g.Key.StockQuantity,
                    TotalQuantitySold = g.Sum(x => x.si.Quantity),
                    TotalRevenueGenerated = g.Sum(x => x.si.TotalPrice),
                    TransactionCount = g.Select(x => x.si.SaleId).Distinct().Count()
                })
                .OrderByDescending(r => r.TotalRevenueGenerated)
                .ThenByDescending(r => r.TotalQuantitySold)
                .ToList();

            var viewModel = new ProductSalesReportViewModel
            {
                StartDate = startDate,
                EndDate = endDate,
                Category = category,
                Categories = _context.Products
                    .Select(p => p.Category)
                    .Distinct()
                    .OrderBy(c => c)
                    .ToList(),
                Rows = rows,
                TotalUnitsSold = rows.Sum(r => r.TotalQuantitySold),
                TotalRevenue = rows.Sum(r => r.TotalRevenueGenerated)
            };

            return View(viewModel);
        }

        // GET: Reports/MonthlyRevenue
        public ActionResult MonthlyRevenue(DateTime? startDate = null, DateTime? endDate = null)
        {
            var salesQuery = SalesService.FilterByDateRange(_context.Sales, startDate, endDate);

            var rawRows = salesQuery
                .GroupBy(s => new { s.SaleDate.Year, s.SaleDate.Month })
                .Select(g => new
                {
                    g.Key.Year,
                    g.Key.Month,
                    TotalTransactions = g.Count(),
                    TotalItemsSold = g.SelectMany(s => s.SaleItems).Sum(si => (int?)si.Quantity) ?? 0,
                    TotalRevenue = g.Sum(s => s.GrandTotal),
                    AverageTransactionValue = g.Average(s => s.GrandTotal)
                })
                .OrderByDescending(r => r.Year)
                .ThenByDescending(r => r.Month)
                .ToList();

            var rows = rawRows.Select(r => new MonthlyRevenueViewModel
            {
                Year = r.Year,
                Month = r.Month,
                MonthLabel = new DateTime(r.Year, r.Month, 1).ToString("MMM yyyy"),
                TotalTransactions = r.TotalTransactions,
                TotalItemsSold = r.TotalItemsSold,
                TotalRevenue = r.TotalRevenue,
                AverageTransactionValue = r.AverageTransactionValue
            }).ToList();

            var viewModel = new MonthlyRevenueReportViewModel
            {
                StartDate = startDate,
                EndDate = endDate,
                Rows = rows,
                TotalTransactions = rows.Sum(r => r.TotalTransactions),
                TotalItemsSold = rows.Sum(r => r.TotalItemsSold),
                TotalRevenue = rows.Sum(r => r.TotalRevenue)
            };

            return View(viewModel);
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

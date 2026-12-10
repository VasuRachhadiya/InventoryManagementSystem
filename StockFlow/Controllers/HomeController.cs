using System;
using System.Configuration;
using System.Data.Common;
using System.Data.Entity;
using System.Data.Entity.Migrations;
using System.Linq;
using System.Net;
using System.Web.Mvc;
using StockFlow.Data;
using StockFlow.ViewModels;

namespace StockFlow.Controllers
{
    public class HomeController : Controller
    {
        private readonly StockFlowDbContext _context;

        public HomeController()
            : this(new StockFlowDbContext())
        {
        }

        public HomeController(StockFlowDbContext context)
        {
            _context = context;
        }

        public ActionResult Index()
        {
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);
            var chartStartDate = today.AddDays(-13);
            var sixMonthsAgo = new DateTime(today.Year, today.Month, 1).AddMonths(-5);

            var dailyRaw = _context.Sales
                .Where(s => s.SaleDate >= chartStartDate && s.SaleDate < tomorrow)
                .GroupBy(s => DbFunctions.TruncateTime(s.SaleDate))
                .Select(g => new
                {
                    Date = g.Key.Value,
                    Revenue = g.Sum(s => s.GrandTotal)
                })
                .ToList()
                .ToDictionary(x => x.Date.Date);

            var dailyLabels = new System.Collections.Generic.List<string>();
            var dailyRevenue = new System.Collections.Generic.List<decimal>();

            for (var d = chartStartDate; d <= today; d = d.AddDays(1))
            {
                dailyLabels.Add(d.ToString("MMM dd"));
                dailyRevenue.Add(dailyRaw.TryGetValue(d.Date, out var entry) ? entry.Revenue : 0m);
            }

            var monthlyRaw = _context.Sales
                .Where(s => s.SaleDate >= sixMonthsAgo)
                .GroupBy(s => new { s.SaleDate.Year, s.SaleDate.Month })
                .Select(g => new
                {
                    g.Key.Year,
                    g.Key.Month,
                    Revenue = g.Sum(s => s.GrandTotal)
                })
                .OrderBy(x => x.Year)
                .ThenBy(x => x.Month)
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
                               select new TopProductViewModel
                               {
                                   ProductId = g.Key.ProductId,
                                   ProductName = g.Key.ProductName,
                                   SKU = g.Key.SKU,
                                   Category = g.Key.Category,
                                   CurrentStock = g.Key.StockQuantity,
                                   TotalQuantitySold = g.Sum(x => x.Quantity),
                                   TotalRevenueGenerated = g.Sum(x => x.TotalPrice)
                               })
                               .OrderByDescending(x => x.TotalRevenueGenerated)
                               .ThenByDescending(x => x.TotalQuantitySold)
                               .Take(5)
                               .ToList();

            var viewModel = new DashboardViewModel
            {
                TotalProducts = _context.Products.Count(),
                TotalUnitsInStock = _context.Products.Sum(p => (int?)p.StockQuantity) ?? 0,
                TotalSalesRevenue = _context.Sales.Sum(s => (decimal?)s.GrandTotal) ?? 0m,
                TotalUnitsSold = _context.SaleItems.Sum(si => (int?)si.Quantity) ?? 0,
                TodaysRevenue = _context.Sales
                    .Where(s => s.SaleDate >= today && s.SaleDate < tomorrow)
                    .Sum(s => (decimal?)s.GrandTotal) ?? 0m,
                TodaysTransactions = _context.Sales
                    .Count(s => s.SaleDate >= today && s.SaleDate < tomorrow),
                TotalTransactions = _context.Sales.Count(),
                LowStockProductsCount = _context.Products.Count(p => p.StockQuantity <= p.ReorderLevel),
                OutOfStockProductsCount = _context.Products.Count(p => p.StockQuantity <= 0),
                DailyChartLabels = dailyLabels,
                DailyChartRevenue = dailyRevenue,
                MonthlyChartLabels = monthlyRaw
                    .Select(m => new DateTime(m.Year, m.Month, 1).ToString("MMM yyyy"))
                    .ToList(),
                MonthlyChartRevenue = monthlyRaw.Select(m => m.Revenue).ToList(),
                TopSellingProducts = topProducts,
                RecentTransactions = _context.Sales
                    .OrderByDescending(s => s.SaleDate)
                    .ThenByDescending(s => s.SaleId)
                    .Take(8)
                    .ToList(),
                LowStockAlerts = _context.Products
                    .Where(p => p.StockQuantity <= p.ReorderLevel)
                    .OrderBy(p => p.StockQuantity)
                    .ThenBy(p => p.ProductName)
                    .ToList()
            };

            return View(viewModel);
        }

        public ActionResult Settings()
        {
            var connString = ConfigurationManager.ConnectionStrings["StockFlowDB"]?.ConnectionString ?? string.Empty;
            var builder = new DbConnectionStringBuilder();
            try
            {
                builder.ConnectionString = connString;
            }
            catch
            {
                // Keep empty builder if malformed
            }

            string dataSource = builder.ContainsKey("Data Source")
                ? Convert.ToString(builder["Data Source"])
                : (builder.ContainsKey("Server") ? Convert.ToString(builder["Server"]) : "Configured via Web.config");

            string dbName = builder.ContainsKey("Initial Catalog")
                ? Convert.ToString(builder["Initial Catalog"])
                : (builder.ContainsKey("Database") ? Convert.ToString(builder["Database"]) : "StockFlowDB");

            var model = new SettingsViewModel
            {
                ApplicationName = ConfigurationManager.AppSettings["ApplicationName"] ?? "StockFlow",
                EnvironmentName = ConfigurationManager.AppSettings["EnvironmentName"] ?? "Development",
                DotNetVersion = ".NET Framework 4.8 (ASP.NET MVC 5 + EF 6)",
                ServerName = Environment.MachineName,
                DatabaseName = dbName,
                DataSourceDisplay = dataSource,
                ServerTime = DateTime.Now
            };

            try
            {
                model.ProductCount = _context.Products.Count();
                model.SaleCount = _context.Sales.Count();
                model.SaleItemCount = _context.SaleItems.Count();
                model.DatabaseConnected = true;
                model.DatabaseStatusMessage = "Connected and healthy";

                var migrator = new DbMigrator(new StockFlow.Migrations.Configuration());
                model.AppliedMigration = migrator.GetDatabaseMigrations().FirstOrDefault() ?? "Initial schema initialized";
            }
            catch (Exception ex)
            {
                model.DatabaseConnected = false;
                model.DatabaseStatusMessage = "Connection failed: " + ex.Message;
                model.AppliedMigration = "Unavailable";
            }

            return View(model);
        }

        public ActionResult NotFound()
        {
            Response.StatusCode = (int)HttpStatusCode.NotFound;
            Response.TrySkipIisCustomErrors = true;
            return View();
        }

        public ActionResult Error()
        {
            Response.StatusCode = (int)HttpStatusCode.InternalServerError;
            Response.TrySkipIisCustomErrors = true;
            return View();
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

using System;
using System.Collections.Generic;
using System.Data.Entity;
using System.Data.Entity.Migrations;
using System.Linq;
using System.Web.Mvc;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using StockFlow.Controllers;
using StockFlow.Data;
using StockFlow.Migrations;
using StockFlow.Models;
using StockFlow.ViewModels;

namespace StockFlow.Tests
{
    [TestClass]
    public class InventoryAndSalesTests
    {
        [ClassInitialize]
        public static void InitializeTestDatabase(TestContext context)
        {
            Database.SetInitializer<StockFlowDbContext>(null);
            using (var db = new StockFlowDbContext())
            {
                if (db.Database.Exists())
                {
                    db.Database.Delete();
                }

                var migrator = new DbMigrator(new Configuration());
                migrator.Update();
            }
        }

        [TestMethod]
        public void Test01_SeedData_ContainsMinimumProductsAndSales()
        {
            using (var db = new StockFlowDbContext())
            {
                Assert.IsTrue(db.Products.Count() >= 15, "Expected at least 15 seeded products.");
                Assert.IsTrue(db.Sales.Count() >= 20, "Expected at least 20 seeded sales.");
                Assert.IsTrue(db.SaleItems.Count() >= 40, "Expected multiple items per seeded sale.");
            }
        }

        [TestMethod]
        public void Test02_CreateProduct_PersistsAndBlocksDuplicateSku()
        {
            using (var db = new StockFlowDbContext())
            using (var controller = new ProductController(db))
            {
                var uniqueSku = "TST-CRT-" + Guid.NewGuid().ToString("N").Substring(0, 6).ToUpperInvariant();
                var newProduct = new Product
                {
                    ProductName = "Test Docking Station",
                    SKU = uniqueSku.ToLowerInvariant(),
                    Description = "Automated test product",
                    Category = "Accessories",
                    UnitPrice = 149.95m,
                    StockQuantity = 20,
                    ReorderLevel = 5
                };

                var result = controller.Create(newProduct) as RedirectToRouteResult;
                Assert.IsNotNull(result, "Expected redirect after creating valid product.");
                Assert.AreEqual("Index", result.RouteValues["action"]);

                var saved = db.Products.FirstOrDefault(p => p.SKU == uniqueSku);
                Assert.IsNotNull(saved, "Product should be normalized to uppercase SKU and saved in SQL Server.");
                Assert.AreEqual(149.95m, saved.UnitPrice);

                // Attempt duplicate SKU
                var duplicate = new Product
                {
                    ProductName = "Duplicate SKU Item",
                    SKU = uniqueSku,
                    Category = "Accessories",
                    UnitPrice = 99.00m,
                    StockQuantity = 5,
                    ReorderLevel = 2
                };

                var dupResult = controller.Create(duplicate) as ViewResult;
                Assert.IsNotNull(dupResult, "Duplicate SKU should return Create view with validation error.");
                Assert.IsFalse(controller.ModelState.IsValid);
                Assert.IsTrue(controller.ModelState.ContainsKey("SKU"));
            }
        }

        [TestMethod]
        public void Test03_UpdateProduct_ModifiesFieldsAndPreservesCreatedAt()
        {
            using (var db = new StockFlowDbContext())
            using (var controller = new ProductController(db))
            {
                var sku = "TST-UPD-" + Guid.NewGuid().ToString("N").Substring(0, 6).ToUpperInvariant();
                var created = new Product
                {
                    ProductName = "Original Monitor",
                    SKU = sku,
                    Category = "Electronics",
                    UnitPrice = 300.00m,
                    StockQuantity = 10,
                    ReorderLevel = 3,
                    CreatedAt = DateTime.Now.AddDays(-10),
                    UpdatedAt = DateTime.Now.AddDays(-10)
                };
                db.Products.Add(created);
                db.SaveChanges();

                var originalCreatedAt = created.CreatedAt;

                var updatedModel = new Product
                {
                    ProductId = created.ProductId,
                    ProductName = "Updated 4K Monitor",
                    SKU = sku,
                    Description = "Updated specs",
                    Category = "Electronics",
                    UnitPrice = 349.50m,
                    StockQuantity = 15,
                    ReorderLevel = 4
                };

                var editResult = controller.Edit(updatedModel) as RedirectToRouteResult;
                Assert.IsNotNull(editResult);

                using (var verifyDb = new StockFlowDbContext())
                {
                    var reloaded = verifyDb.Products.Find(created.ProductId);
                    Assert.IsNotNull(reloaded);
                    Assert.AreEqual("Updated 4K Monitor", reloaded.ProductName);
                    Assert.AreEqual(349.50m, reloaded.UnitPrice);
                    Assert.AreEqual(15, reloaded.StockQuantity);
                    Assert.AreEqual(originalCreatedAt.ToString("yyyy-MM-dd HH:mm"), reloaded.CreatedAt.ToString("yyyy-MM-dd HH:mm"));
                }
            }
        }

        [TestMethod]
        public void Test04_SearchAndFilterProducts_ReturnsExpectedMatches()
        {
            using (var db = new StockFlowDbContext())
            using (var controller = new ProductController(db))
            {
                var bySkuView = controller.Index("SF-LAP-001", null, null) as ViewResult;
                Assert.IsNotNull(bySkuView);
                var bySkuModel = bySkuView.Model as ProductIndexViewModel;
                Assert.IsNotNull(bySkuModel);
                Assert.AreEqual(1, bySkuModel.Products.Count);
                Assert.AreEqual("SF-LAP-001", bySkuModel.Products[0].SKU);

                var lowStockView = controller.Index(null, null, "alert") as ViewResult;
                var lowStockModel = lowStockView.Model as ProductIndexViewModel;
                Assert.IsNotNull(lowStockModel);
                Assert.IsTrue(lowStockModel.Products.All(p => p.StockQuantity <= p.ReorderLevel));
                Assert.IsTrue(lowStockModel.Products.Count >= 5);
            }
        }

        [TestMethod]
        public void Test05_ProcessMultiItemSale_DeductsStockIgnoresClientPricesAndGeneratesInvoice()
        {
            using (var db = new StockFlowDbContext())
            {
                var prodA = db.Products.First(p => p.SKU == "SF-LAP-001");
                var prodB = db.Products.First(p => p.SKU == "SF-CBL-015");
                int initialStockA = prodA.StockQuantity;
                int initialStockB = prodB.StockQuantity;

                var service = new SalesService(db);
                var saleModel = new SaleViewModel
                {
                    CustomerName = "Integration Test Corp",
                    SaleDate = DateTime.Now,
                    Discount = 50.00m,
                    Tax = 25.00m,
                    PaymentMethod = "Credit Card",
                    PaymentStatus = "Paid",
                    Items = new List<SaleItemViewModel>
                    {
                        // Submit tampered client UnitPrice = 0.01 to prove server ignores client price
                        new SaleItemViewModel { ProductId = prodA.ProductId, Quantity = 1, UnitPrice = 0.01m, LineTotal = 0.01m },
                        // Duplicate product rows for prodB (2 + 3 = 5 total)
                        new SaleItemViewModel { ProductId = prodB.ProductId, Quantity = 2, UnitPrice = 0.01m },
                        new SaleItemViewModel { ProductId = prodB.ProductId, Quantity = 3, UnitPrice = 0.01m }
                    }
                };

                var result = service.ProcessSale(saleModel);
                Assert.IsTrue(result.Success, string.Join("; ", result.Errors.Select(e => e.Message)));
                Assert.IsNotNull(result.Sale);
                StringAssert.StartsWith(result.Sale.InvoiceNumber, $"INV-{saleModel.SaleDate:yyyyMMdd}-");

                decimal expectedSubTotal = prodA.UnitPrice * 1 + prodB.UnitPrice * 5;
                decimal expectedGrandTotal = expectedSubTotal - 50.00m + 25.00m;
                Assert.AreEqual(expectedSubTotal, result.Sale.SubTotal);
                Assert.AreEqual(expectedGrandTotal, result.Sale.GrandTotal);
                Assert.AreEqual(2, result.Sale.SaleItems.Count, "Duplicate product lines should be consolidated cleanly.");

                using (var verifyDb = new StockFlowDbContext())
                {
                    var reloadedA = verifyDb.Products.Find(prodA.ProductId);
                    var reloadedB = verifyDb.Products.Find(prodB.ProductId);
                    Assert.AreEqual(initialStockA - 1, reloadedA.StockQuantity);
                    Assert.AreEqual(initialStockB - 5, reloadedB.StockQuantity);
                }
            }
        }

        [TestMethod]
        public void Test06_InsufficientStockAndDuplicateOverflow_AreRejectedWithoutDeductingInventory()
        {
            using (var db = new StockFlowDbContext())
            {
                var lowProd = db.Products.First(p => p.SKU == "SF-MOU-004"); // StockQuantity = 3
                int stockBefore = lowProd.StockQuantity;
                int salesCountBefore = db.Sales.Count();

                var service = new SalesService(db);

                // Case A: Single item exceeding stock
                var overRequest = new SaleViewModel
                {
                    CustomerName = "Overbuy Customer",
                    SaleDate = DateTime.Now,
                    PaymentMethod = "Cash",
                    PaymentStatus = "Paid",
                    Items = new List<SaleItemViewModel>
                    {
                        new SaleItemViewModel { ProductId = lowProd.ProductId, Quantity = stockBefore + 5 }
                    }
                };

                var resA = service.ProcessSale(overRequest);
                Assert.IsFalse(resA.Success);
                Assert.IsTrue(resA.Errors.Any(e => e.Message.Contains("Insufficient stock")));

                // Case B: Duplicate product entries whose combined quantity exceeds stock
                var duplicateOverflow = new SaleViewModel
                {
                    CustomerName = "Split Overflow Customer",
                    SaleDate = DateTime.Now,
                    PaymentMethod = "Cash",
                    PaymentStatus = "Paid",
                    Items = new List<SaleItemViewModel>
                    {
                        new SaleItemViewModel { ProductId = lowProd.ProductId, Quantity = stockBefore },
                        new SaleItemViewModel { ProductId = lowProd.ProductId, Quantity = 1 }
                    }
                };

                var resB = service.ProcessSale(duplicateOverflow);
                Assert.IsFalse(resB.Success);
                Assert.IsTrue(resB.Errors.Any(e => e.Message.Contains("Insufficient stock")));

                using (var verifyDb = new StockFlowDbContext())
                {
                    Assert.AreEqual(stockBefore, verifyDb.Products.Find(lowProd.ProductId).StockQuantity);
                    Assert.AreEqual(salesCountBefore, verifyDb.Sales.Count());
                }
            }
        }

        [TestMethod]
        public void Test07_InvalidSaleInputs_NegativeQuantitiesAndExcessDiscount_AreRejected()
        {
            using (var db = new StockFlowDbContext())
            {
                var prod = db.Products.First(p => p.SKU == "SF-PAD-016");
                int stockBefore = prod.StockQuantity;
                var service = new SalesService(db);

                var negativeQtySale = new SaleViewModel
                {
                    CustomerName = "Negative Qty Test",
                    Items = new List<SaleItemViewModel>
                    {
                        new SaleItemViewModel { ProductId = prod.ProductId, Quantity = 5 },
                        new SaleItemViewModel { ProductId = prod.ProductId, Quantity = -2 }
                    }
                };

                var negResult = service.ProcessSale(negativeQtySale);
                Assert.IsFalse(negResult.Success, "Negative quantity row must be rejected before grouping.");

                var excessDiscountSale = new SaleViewModel
                {
                    CustomerName = "Excess Discount Test",
                    Discount = prod.UnitPrice * 10,
                    Items = new List<SaleItemViewModel>
                    {
                        new SaleItemViewModel { ProductId = prod.ProductId, Quantity = 1 }
                    }
                };

                var discResult = service.ProcessSale(excessDiscountSale);
                Assert.IsFalse(discResult.Success, "Discount exceeding subtotal must be rejected.");

                Assert.AreEqual(stockBefore, db.Products.Find(prod.ProductId).StockQuantity);
            }
        }

        [TestMethod]
        public void Test08_DatabaseTransaction_RollsBackCompletelyOnFailure()
        {
            using (var db = new StockFlowDbContext())
            {
                var prod = db.Products.First(p => p.SKU == "SF-MON-002");
                int stockBefore = prod.StockQuantity;
                int salesCountBefore = db.Sales.Count();
                int saleItemsCountBefore = db.SaleItems.Count();

                var service = new SalesService(db);
                var saleModel = new SaleViewModel
                {
                    CustomerName = "Rollback Verification Client",
                    SaleDate = DateTime.Now,
                    Discount = 0m,
                    Tax = 10m,
                    PaymentMethod = "Credit Card",
                    PaymentStatus = "Paid",
                    Items = new List<SaleItemViewModel>
                    {
                        new SaleItemViewModel { ProductId = prod.ProductId, Quantity = 2 }
                    }
                };

                // Simulate failure after SaveChanges() inside transaction, before Commit()
                var result = service.ProcessSale(saleModel, () =>
                {
                    throw new InvalidOperationException("Simulated mid-transaction database failure.");
                });

                Assert.IsFalse(result.Success);
                Assert.IsTrue(result.Errors.Any(e => e.Message.Contains("rolled back")));

                using (var verifyDb = new StockFlowDbContext())
                {
                    Assert.AreEqual(stockBefore, verifyDb.Products.Find(prod.ProductId).StockQuantity, "Inventory deduction must roll back on failure.");
                    Assert.AreEqual(salesCountBefore, verifyDb.Sales.Count(), "Sale record must roll back on failure.");
                    Assert.AreEqual(saleItemsCountBefore, verifyDb.SaleItems.Count(), "SaleItems must roll back on failure.");
                }
            }
        }

        [TestMethod]
        public void Test09_LinqReports_DailySalesSummaryProductAndMonthlyQueriesExecuteCorrectly()
        {
            using (var db = new StockFlowDbContext())
            using (var reports = new ReportsController(db))
            using (var home = new HomeController(db))
            {
                // Daily Revenue
                var dailyView = reports.DailyRevenue(null, null) as ViewResult;
                Assert.IsNotNull(dailyView);
                var dailyModel = dailyView.Model as DailyRevenueReportViewModel;
                Assert.IsNotNull(dailyModel);
                Assert.IsTrue(dailyModel.Rows.Count > 0);
                Assert.AreEqual(db.Sales.Sum(s => s.GrandTotal), dailyModel.TotalRevenue);
                Assert.AreEqual(db.Sales.Count(), dailyModel.TotalTransactions);
                Assert.AreEqual(db.SaleItems.Sum(si => si.Quantity), dailyModel.TotalItemsSold);

                // Itemized Sales Summary
                var summaryView = reports.SalesSummary(null, null, null) as ViewResult;
                var summaryModel = summaryView.Model as SalesSummaryReportViewModel;
                Assert.IsNotNull(summaryModel);
                Assert.AreEqual(db.SaleItems.Count(), summaryModel.Items.Count);
                Assert.AreEqual(db.SaleItems.Sum(si => si.TotalPrice), summaryModel.TotalLineRevenue);

                // Product Sales
                var prodSalesView = reports.ProductSales(null, null, null) as ViewResult;
                var prodSalesModel = prodSalesView.Model as ProductSalesReportViewModel;
                Assert.IsNotNull(prodSalesModel);
                Assert.AreEqual(db.SaleItems.Sum(si => si.Quantity), prodSalesModel.TotalUnitsSold);

                // Monthly Revenue with date-range filter
                var start = DateTime.Today.AddDays(-45);
                var end = DateTime.Today;
                var monthlyView = reports.MonthlyRevenue(start, end) as ViewResult;
                var monthlyModel = monthlyView.Model as MonthlyRevenueReportViewModel;
                Assert.IsNotNull(monthlyModel);
                Assert.IsTrue(monthlyModel.Rows.Count >= 1);

                var expectedFilteredRevenue = db.Sales
                    .Where(s => s.SaleDate >= start && s.SaleDate < DbFunctions.AddDays(end, 1))
                    .Sum(s => s.GrandTotal);
                Assert.AreEqual(expectedFilteredRevenue, monthlyModel.TotalRevenue);

                // Dashboard Index
                var dashView = home.Index() as ViewResult;
                var dashModel = dashView.Model as DashboardViewModel;
                Assert.IsNotNull(dashModel);
                Assert.AreEqual(db.Products.Count(), dashModel.TotalProducts);
                Assert.AreEqual(db.Sales.Count(), dashModel.TotalTransactions);
                Assert.AreEqual(14, dashModel.DailyChartLabels.Count);
            }
        }

        [TestMethod]
        public void Test10_DeleteProduct_BlocksReferencedProductAndDeletesUnreferencedProduct()
        {
            using (var db = new StockFlowDbContext())
            using (var controller = new ProductController(db))
            {
                // Referenced product should NOT be deleted
                var referenced = db.SaleItems.Select(si => si.Product).First();
                controller.DeleteConfirmed(referenced.ProductId);
                Assert.IsNotNull(db.Products.Find(referenced.ProductId), "Referenced product must remain intact.");

                // Unreferenced product CAN be deleted
                var temp = new Product
                {
                    ProductName = "Temp Disposable SKU",
                    SKU = "TST-DEL-" + Guid.NewGuid().ToString("N").Substring(0, 6).ToUpperInvariant(),
                    Category = "Accessories",
                    UnitPrice = 10.00m,
                    StockQuantity = 5,
                    ReorderLevel = 1,
                    CreatedAt = DateTime.Now,
                    UpdatedAt = DateTime.Now
                };
                db.Products.Add(temp);
                db.SaveChanges();

                controller.DeleteConfirmed(temp.ProductId);
                Assert.IsNull(db.Products.Find(temp.ProductId), "Unreferenced product should be deleted cleanly.");
            }
        }
    }
}

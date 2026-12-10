using System;
using System.Collections.Generic;
using System.Data.Entity.Migrations;
using System.Linq;
using StockFlow.Data;
using StockFlow.Models;

namespace StockFlow.Migrations
{
    public sealed class Configuration : DbMigrationsConfiguration<StockFlowDbContext>
    {
        public Configuration()
        {
            AutomaticMigrationsEnabled = false;
            ContextKey = "StockFlow.Data.StockFlowDbContext";
        }

        protected override void Seed(StockFlowDbContext context)
        {
            if (context.Products.Any() || context.Sales.Any())
            {
                return;
            }

            var baseDate = DateTime.Today;

            var products = new List<Product>
            {
                new Product
                {
                    ProductName = "ThinkPro X14 Business Laptop",
                    SKU = "SF-LAP-001",
                    Description = "14-inch enterprise ultrabook with 16GB RAM, 512GB NVMe SSD, and Intel Core Ultra processor.",
                    Category = "Electronics",
                    UnitPrice = 1249.00m,
                    StockQuantity = 18,
                    ReorderLevel = 5,
                    CreatedAt = baseDate.AddDays(-140),
                    UpdatedAt = baseDate.AddDays(-2)
                },
                new Product
                {
                    ProductName = "UltraView 27\" 4K IPS Monitor",
                    SKU = "SF-MON-002",
                    Description = "27-inch UHD 3840x2160 USB-C hub display with 99% sRGB calibration and height-adjustable stand.",
                    Category = "Electronics",
                    UnitPrice = 429.00m,
                    StockQuantity = 14,
                    ReorderLevel = 4,
                    CreatedAt = baseDate.AddDays(-138),
                    UpdatedAt = baseDate.AddDays(-1)
                },
                new Product
                {
                    ProductName = "MechType Pro Wireless Keyboard",
                    SKU = "SF-KEY-003",
                    Description = "Low-profile hot-swappable mechanical keyboard with multi-device Bluetooth and USB-C receiver.",
                    Category = "Peripherals",
                    UnitPrice = 129.99m,
                    StockQuantity = 26,
                    ReorderLevel = 8,
                    CreatedAt = baseDate.AddDays(-135),
                    UpdatedAt = baseDate.AddDays(-3)
                },
                new Product
                {
                    ProductName = "Precision Ergonomic Mouse",
                    SKU = "SF-MOU-004",
                    Description = "Wireless contoured productivity mouse with 8000 DPI optical sensor and silent magnetic scroll wheel.",
                    Category = "Peripherals",
                    UnitPrice = 59.99m,
                    StockQuantity = 3,
                    ReorderLevel = 10,
                    CreatedAt = baseDate.AddDays(-132),
                    UpdatedAt = baseDate.AddDays(-1)
                },
                new Product
                {
                    ProductName = "Thunderbolt 4 USB-C Dock",
                    SKU = "SF-DOC-005",
                    Description = "11-in-1 aluminum workstation dock with dual 4K display output, 96W host charging, and 2.5GbE LAN.",
                    Category = "Accessories",
                    UnitPrice = 189.00m,
                    StockQuantity = 4,
                    ReorderLevel = 6,
                    CreatedAt = baseDate.AddDays(-130),
                    UpdatedAt = baseDate.AddDays(-2)
                },
                new Product
                {
                    ProductName = "Velocity NVMe 2TB External SSD",
                    SKU = "SF-SSD-006",
                    Description = "Rugged IP65 USB 3.2 Gen 2x2 portable SSD delivering up to 2000 MB/s read and write speeds.",
                    Category = "Storage",
                    UnitPrice = 219.50m,
                    StockQuantity = 22,
                    ReorderLevel = 6,
                    CreatedAt = baseDate.AddDays(-128),
                    UpdatedAt = baseDate.AddDays(-4)
                },
                new Product
                {
                    ProductName = "ArchiveVault 8TB Desktop HDD",
                    SKU = "SF-HDD-007",
                    Description = "7200 RPM enterprise-grade desktop backup drive with hardware encryption and USB-C interface.",
                    Category = "Storage",
                    UnitPrice = 179.00m,
                    StockQuantity = 12,
                    ReorderLevel = 5,
                    CreatedAt = baseDate.AddDays(-125),
                    UpdatedAt = baseDate.AddDays(-5)
                },
                new Product
                {
                    ProductName = "NetCore Wi-Fi 6E Mesh Router",
                    SKU = "SF-RTR-008",
                    Description = "Tri-band AXE5400 office router with dedicated 6GHz backhaul and WPA3 enterprise security.",
                    Category = "Networking",
                    UnitPrice = 299.00m,
                    StockQuantity = 9,
                    ReorderLevel = 4,
                    CreatedAt = baseDate.AddDays(-122),
                    UpdatedAt = baseDate.AddDays(-6)
                },
                new Product
                {
                    ProductName = "GigaSwitch 24-Port Managed Switch",
                    SKU = "SF-SWT-009",
                    Description = "Rackmount Layer 2+ Gigabit Ethernet switch with 4 SFP+ 10G uplinks and VLAN support.",
                    Category = "Networking",
                    UnitPrice = 349.00m,
                    StockQuantity = 2,
                    ReorderLevel = 4,
                    CreatedAt = baseDate.AddDays(-120),
                    UpdatedAt = baseDate.AddDays(-2)
                },
                new Product
                {
                    ProductName = "ErgoFlex Mesh Task Chair",
                    SKU = "SF-CHR-010",
                    Description = "Breathable lumbar-support office chair with 4D armrests and synchronous tilt mechanism.",
                    Category = "Office Furniture",
                    UnitPrice = 389.00m,
                    StockQuantity = 7,
                    ReorderLevel = 3,
                    CreatedAt = baseDate.AddDays(-118),
                    UpdatedAt = baseDate.AddDays(-3)
                },
                new Product
                {
                    ProductName = "Apex Standing Desk 60\"",
                    SKU = "SF-DSK-011",
                    Description = "Dual-motor electric sit-stand desk frame with bamboo top and 4 memory height presets.",
                    Category = "Office Furniture",
                    UnitPrice = 649.00m,
                    StockQuantity = 5,
                    ReorderLevel = 3,
                    CreatedAt = baseDate.AddDays(-115),
                    UpdatedAt = baseDate.AddDays(-7)
                },
                new Product
                {
                    ProductName = "StudioClear ANC Headset",
                    SKU = "SF-HDS-012",
                    Description = "Active noise-canceling conference headset with dual-mic AI noise suppression and charging dock.",
                    Category = "Peripherals",
                    UnitPrice = 159.00m,
                    StockQuantity = 0,
                    ReorderLevel = 5,
                    CreatedAt = baseDate.AddDays(-112),
                    UpdatedAt = baseDate.AddDays(-1)
                },
                new Product
                {
                    ProductName = "StreamPro 4K Webcam",
                    SKU = "SF-CAM-013",
                    Description = "Sony STARVIS 4K HDR conference camera with dual stereo mics and magnetic privacy cover.",
                    Category = "Peripherals",
                    UnitPrice = 119.00m,
                    StockQuantity = 19,
                    ReorderLevel = 6,
                    CreatedAt = baseDate.AddDays(-110),
                    UpdatedAt = baseDate.AddDays(-8)
                },
                new Product
                {
                    ProductName = "PowerGuard 1500VA Smart UPS",
                    SKU = "SF-UPS-014",
                    Description = "Pure sine wave battery backup with LCD telemetry and 10 surge-protected outlets.",
                    Category = "Electronics",
                    UnitPrice = 249.00m,
                    StockQuantity = 4,
                    ReorderLevel = 5,
                    CreatedAt = baseDate.AddDays(-108),
                    UpdatedAt = baseDate.AddDays(-2)
                },
                new Product
                {
                    ProductName = "Braided USB-C 100W Cable (2m)",
                    SKU = "SF-CBL-015",
                    Description = "Nylon-braided USB-C to USB-C Power Delivery cable supporting 100W fast charging and 10Gbps data.",
                    Category = "Accessories",
                    UnitPrice = 24.99m,
                    StockQuantity = 55,
                    ReorderLevel = 15,
                    CreatedAt = baseDate.AddDays(-105),
                    UpdatedAt = baseDate.AddDays(-1)
                },
                new Product
                {
                    ProductName = "WoolDesk Extended Desk Mat",
                    SKU = "SF-PAD-016",
                    Description = "900x400mm merino felt and vegan leather desk pad with stitched edges.",
                    Category = "Accessories",
                    UnitPrice = 39.99m,
                    StockQuantity = 30,
                    ReorderLevel = 10,
                    CreatedAt = baseDate.AddDays(-102),
                    UpdatedAt = baseDate.AddDays(-4)
                },
                new Product
                {
                    ProductName = "CloudBox 4-Bay NAS Enclosure",
                    SKU = "SF-NAS-017",
                    Description = "Diskless 4-bay network attached storage server with dual 2.5GbE ports and RAID 5/6 support.",
                    Category = "Storage",
                    UnitPrice = 499.00m,
                    StockQuantity = 6,
                    ReorderLevel = 2,
                    CreatedAt = baseDate.AddDays(-98),
                    UpdatedAt = baseDate.AddDays(-5)
                },
                new Product
                {
                    ProductName = "DualLift Pneumatic Monitor Arm",
                    SKU = "SF-ARM-018",
                    Description = "Heavy-duty dual-monitor gas-spring mount supporting two 32-inch VESA displays.",
                    Category = "Office Furniture",
                    UnitPrice = 139.00m,
                    StockQuantity = 3,
                    ReorderLevel = 5,
                    CreatedAt = baseDate.AddDays(-95),
                    UpdatedAt = baseDate.AddDays(-2)
                }
            };

            context.Products.AddRange(products);
            context.SaveChanges();

            var productBySku = products.ToDictionary(p => p.SKU);

            var seedSalesPlan = new[]
            {
                new { OffsetDays = -112, Hour = 10, Customer = "Apex Logistics Group", Method = "Bank Transfer", Status = "Paid", Discount = 150.00m, TaxRate = 0.08m, Lines = new[] { ("SF-LAP-001", 3), ("SF-MON-002", 3), ("SF-DOC-005", 3) } },
                new { OffsetDays = -105, Hour = 14, Customer = "Northstar Financial", Method = "Credit Card", Status = "Paid", Discount = 50.00m, TaxRate = 0.08m, Lines = new[] { ("SF-CHR-010", 4), ("SF-DSK-011", 2) } },
                new { OffsetDays = -97,  Hour = 11, Customer = "BlueRidge Studios", Method = "Credit Card", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-SSD-006", 5), ("SF-CAM-013", 3), ("SF-PAD-016", 6) } },
                new { OffsetDays = -89,  Hour = 16, Customer = "Summit Healthcare IT", Method = "Bank Transfer", Status = "Paid", Discount = 100.00m, TaxRate = 0.07m, Lines = new[] { ("SF-RTR-008", 2), ("SF-SWT-009", 2), ("SF-UPS-014", 2) } },
                new { OffsetDays = -81,  Hour = 9,  Customer = "Vertex Architecture", Method = "Debit Card", Status = "Paid", Discount = 25.00m, TaxRate = 0.08m, Lines = new[] { ("SF-MON-002", 4), ("SF-ARM-018", 2) } },
                new { OffsetDays = -74,  Hour = 15, Customer = "Cascade Retail Labs", Method = "Credit Card", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-KEY-003", 6), ("SF-MOU-004", 6), ("SF-CBL-015", 10) } },
                new { OffsetDays = -66,  Hour = 13, Customer = "Horizon Cloud Ops", Method = "Bank Transfer", Status = "Paid", Discount = 200.00m, TaxRate = 0.08m, Lines = new[] { ("SF-NAS-017", 2), ("SF-HDD-007", 6), ("SF-UPS-014", 1) } },
                new { OffsetDays = -58,  Hour = 10, Customer = "Harbor Legal Partners", Method = "Credit Card", Status = "Paid", Discount = 40.00m, TaxRate = 0.08m, Lines = new[] { ("SF-LAP-001", 2), ("SF-HDS-012", 2), ("SF-DOC-005", 2) } },
                new { OffsetDays = -51,  Hour = 17, Customer = "Metro Design Collective", Method = "Digital Wallet", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-DSK-011", 3), ("SF-CHR-010", 3), ("SF-PAD-016", 4) } },
                new { OffsetDays = -43,  Hour = 12, Customer = "Crescent BioLabs", Method = "Bank Transfer", Status = "Paid", Discount = 75.00m, TaxRate = 0.07m, Lines = new[] { ("SF-LAP-001", 2), ("SF-SSD-006", 4), ("SF-CAM-013", 2) } },
                new { OffsetDays = -36,  Hour = 11, Customer = "Oakwood Engineering", Method = "Credit Card", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-MON-002", 3), ("SF-KEY-003", 3), ("SF-MOU-004", 3) } },
                new { OffsetDays = -29,  Hour = 15, Customer = "Redwood Media Group", Method = "Credit Card", Status = "Paid", Discount = 60.00m, TaxRate = 0.08m, Lines = new[] { ("SF-NAS-017", 1), ("SF-HDD-007", 4), ("SF-CBL-015", 8) } },
                new { OffsetDays = -22,  Hour = 10, Customer = "Silverline Freight", Method = "Cash", Status = "Paid", Discount = 15.00m, TaxRate = 0.08m, Lines = new[] { ("SF-RTR-008", 2), ("SF-CBL-015", 12), ("SF-PAD-016", 5) } },
                new { OffsetDays = -16,  Hour = 14, Customer = "Ironclad Security Corp", Method = "Bank Transfer", Status = "Paid", Discount = 120.00m, TaxRate = 0.08m, Lines = new[] { ("SF-SWT-009", 2), ("SF-UPS-014", 3), ("SF-LAP-001", 1) } },
                new { OffsetDays = -12,  Hour = 9,  Customer = "BrightPath Academy", Method = "Credit Card", Status = "Paid", Discount = 30.00m, TaxRate = 0.08m, Lines = new[] { ("SF-CAM-013", 5), ("SF-HDS-012", 4), ("SF-KEY-003", 4) } },
                new { OffsetDays = -9,   Hour = 16, Customer = "Beacon Analytics", Method = "Debit Card", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-MON-002", 2), ("SF-ARM-018", 2), ("SF-DOC-005", 2) } },
                new { OffsetDays = -7,   Hour = 11, Customer = "Kestrel Robotics", Method = "Bank Transfer", Status = "Paid", Discount = 100.00m, TaxRate = 0.08m, Lines = new[] { ("SF-LAP-001", 2), ("SF-SSD-006", 3), ("SF-MOU-004", 4) } },
                new { OffsetDays = -5,   Hour = 13, Customer = "Evergreen Ventures", Method = "Credit Card", Status = "Paid", Discount = 25.00m, TaxRate = 0.08m, Lines = new[] { ("SF-CHR-010", 2), ("SF-DSK-011", 1), ("SF-PAD-016", 3) } },
                new { OffsetDays = -4,   Hour = 15, Customer = "Pulse Telemetry Ltd", Method = "Digital Wallet", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-KEY-003", 4), ("SF-CAM-013", 2), ("SF-CBL-015", 6) } },
                new { OffsetDays = -3,   Hour = 10, Customer = "Pacific Dental Clinic", Method = "Credit Card", Status = "Paid", Discount = 50.00m, TaxRate = 0.08m, Lines = new[] { ("SF-LAP-001", 1), ("SF-MON-002", 2), ("SF-UPS-014", 1) } },
                new { OffsetDays = -2,   Hour = 17, Customer = "Vanguard Logistics", Method = "Bank Transfer", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-RTR-008", 1), ("SF-HDD-007", 2), ("SF-SSD-006", 2) } },
                new { OffsetDays = -1,   Hour = 12, Customer = "Clearwater Advisors", Method = "Credit Card", Status = "Paid", Discount = 35.00m, TaxRate = 0.08m, Lines = new[] { ("SF-DOC-005", 2), ("SF-KEY-003", 3), ("SF-MOU-004", 3) } },
                new { OffsetDays = 0,    Hour = 9,  Customer = "Skyline Software Inc", Method = "Credit Card", Status = "Paid", Discount = 75.00m, TaxRate = 0.08m, Lines = new[] { ("SF-LAP-001", 2), ("SF-MON-002", 2), ("SF-CBL-015", 4) } },
                new { OffsetDays = 0,    Hour = 11, Customer = "Atlas Coworking Hub", Method = "Digital Wallet", Status = "Paid", Discount = 0.00m, TaxRate = 0.08m, Lines = new[] { ("SF-CHR-010", 2), ("SF-CAM-013", 3), ("SF-PAD-016", 4) } }
            };

            var dailyCounters = new Dictionary<string, int>();
            var seededSales = new List<Sale>();

            foreach (var plan in seedSalesPlan)
            {
                var saleDate = baseDate.AddDays(plan.OffsetDays).AddHours(plan.Hour).AddMinutes(15);
                var dayKey = saleDate.ToString("yyyyMMdd");
                if (!dailyCounters.ContainsKey(dayKey))
                {
                    dailyCounters[dayKey] = 0;
                }
                dailyCounters[dayKey]++;

                var invoiceNumber = $"INV-{dayKey}-{dailyCounters[dayKey]:D4}";
                var saleItems = new List<SaleItem>();
                decimal subTotal = 0m;

                foreach (var line in plan.Lines)
                {
                    var prod = productBySku[line.Item1];
                    var totalPrice = Math.Round(prod.UnitPrice * line.Item2, 2, MidpointRounding.AwayFromZero);
                    subTotal += totalPrice;

                    saleItems.Add(new SaleItem
                    {
                        ProductId = prod.ProductId,
                        Quantity = line.Item2,
                        UnitPrice = prod.UnitPrice,
                        TotalPrice = totalPrice
                    });
                }

                subTotal = Math.Round(subTotal, 2, MidpointRounding.AwayFromZero);
                var discount = Math.Min(plan.Discount, subTotal);
                var tax = Math.Round((subTotal - discount) * plan.TaxRate, 2, MidpointRounding.AwayFromZero);
                var grandTotal = Math.Round(subTotal - discount + tax, 2, MidpointRounding.AwayFromZero);

                seededSales.Add(new Sale
                {
                    InvoiceNumber = invoiceNumber,
                    CustomerName = plan.Customer,
                    SaleDate = saleDate,
                    SubTotal = subTotal,
                    Discount = discount,
                    Tax = tax,
                    GrandTotal = grandTotal,
                    PaymentMethod = plan.Method,
                    PaymentStatus = plan.Status,
                    SaleItems = saleItems
                });
            }

            context.Sales.AddRange(seededSales);
            context.SaveChanges();
        }
    }
}

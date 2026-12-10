using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using StockFlow.Models;

namespace StockFlow.ViewModels
{
    public class ProductIndexViewModel
    {
        public string Search { get; set; }
        public string Category { get; set; }
        public string StockFilter { get; set; }
        public List<string> Categories { get; set; } = new List<string>();
        public List<Product> Products { get; set; } = new List<Product>();
        public int TotalProductsCount { get; set; }
        public int LowStockCount { get; set; }
        public int OutOfStockCount { get; set; }
        public decimal TotalInventoryValue { get; set; }
    }

    public class ProductDetailsViewModel
    {
        public Product Product { get; set; }
        public int TotalUnitsSold { get; set; }
        public decimal TotalRevenueGenerated { get; set; }
        public int OrderCount { get; set; }
        public List<SaleSummaryItemViewModel> RecentSales { get; set; } = new List<SaleSummaryItemViewModel>();
    }

    public class SaleSummaryItemViewModel
    {
        public int SaleId { get; set; }

        [Display(Name = "Invoice Number")]
        public string InvoiceNumber { get; set; }

        [Display(Name = "Customer Name")]
        public string CustomerName { get; set; }

        [Display(Name = "Sale Date")]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd HH:mm}")]
        public DateTime SaleDate { get; set; }

        [Display(Name = "Product Name")]
        public string ProductName { get; set; }

        public string SKU { get; set; }

        public int Quantity { get; set; }

        [Display(Name = "Unit Price")]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal UnitPrice { get; set; }

        [Display(Name = "Total Price")]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal TotalPrice { get; set; }
    }

    public class SalesSummaryReportViewModel
    {
        public string Search { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public List<SaleSummaryItemViewModel> Items { get; set; } = new List<SaleSummaryItemViewModel>();
        public int TotalUnits { get; set; }
        public decimal TotalLineRevenue { get; set; }
    }

    public class ProductSalesViewModel
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string SKU { get; set; }
        public string Category { get; set; }
        public int CurrentStock { get; set; }
        public int TotalQuantitySold { get; set; }

        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal TotalRevenueGenerated { get; set; }

        public int TransactionCount { get; set; }
    }

    public class ProductSalesReportViewModel
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string Category { get; set; }
        public List<string> Categories { get; set; } = new List<string>();
        public List<ProductSalesViewModel> Rows { get; set; } = new List<ProductSalesViewModel>();
        public int TotalUnitsSold { get; set; }
        public decimal TotalRevenue { get; set; }
    }

    public class MonthlyRevenueViewModel
    {
        public int Year { get; set; }
        public int Month { get; set; }
        public string MonthLabel { get; set; }
        public int TotalTransactions { get; set; }
        public int TotalItemsSold { get; set; }

        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal TotalRevenue { get; set; }

        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal AverageTransactionValue { get; set; }
    }

    public class MonthlyRevenueReportViewModel
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public List<MonthlyRevenueViewModel> Rows { get; set; } = new List<MonthlyRevenueViewModel>();
        public int TotalTransactions { get; set; }
        public int TotalItemsSold { get; set; }
        public decimal TotalRevenue { get; set; }
    }

    public class ReportsIndexViewModel
    {
        public decimal TotalRevenue { get; set; }
        public int TotalTransactions { get; set; }
        public int TotalUnitsSold { get; set; }
        public decimal AverageOrderValue { get; set; }
        public decimal TodaysRevenue { get; set; }
        public string TopProductName { get; set; }
        public int TopProductUnits { get; set; }
        public List<DailyRevenueViewModel> RecentDailyRevenue { get; set; } = new List<DailyRevenueViewModel>();
        public List<ProductSalesViewModel> TopProducts { get; set; } = new List<ProductSalesViewModel>();
    }
}

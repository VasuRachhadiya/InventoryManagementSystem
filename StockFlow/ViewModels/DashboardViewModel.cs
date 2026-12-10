using System;
using System.Collections.Generic;
using StockFlow.Models;

namespace StockFlow.ViewModels
{
    public class DashboardViewModel
    {
        public int TotalProducts { get; set; }
        public int TotalUnitsInStock { get; set; }
        public decimal TotalSalesRevenue { get; set; }
        public int TotalUnitsSold { get; set; }
        public decimal TodaysRevenue { get; set; }
        public int TodaysTransactions { get; set; }
        public int TotalTransactions { get; set; }
        public int LowStockProductsCount { get; set; }
        public int OutOfStockProductsCount { get; set; }

        public List<string> DailyChartLabels { get; set; } = new List<string>();
        public List<decimal> DailyChartRevenue { get; set; } = new List<decimal>();

        public List<string> MonthlyChartLabels { get; set; } = new List<string>();
        public List<decimal> MonthlyChartRevenue { get; set; } = new List<decimal>();

        public List<TopProductViewModel> TopSellingProducts { get; set; } = new List<TopProductViewModel>();
        public List<Sale> RecentTransactions { get; set; } = new List<Sale>();
        public List<Product> LowStockAlerts { get; set; } = new List<Product>();
    }

    public class TopProductViewModel
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string SKU { get; set; }
        public string Category { get; set; }
        public int TotalQuantitySold { get; set; }
        public decimal TotalRevenueGenerated { get; set; }
        public int CurrentStock { get; set; }
    }

    public class SettingsViewModel
    {
        public string ApplicationName { get; set; }
        public string EnvironmentName { get; set; }
        public string DotNetVersion { get; set; }
        public string ServerName { get; set; }
        public string DatabaseName { get; set; }
        public string DataSourceDisplay { get; set; }
        public bool DatabaseConnected { get; set; }
        public string DatabaseStatusMessage { get; set; }
        public string AppliedMigration { get; set; }
        public int ProductCount { get; set; }
        public int SaleCount { get; set; }
        public int SaleItemCount { get; set; }
        public DateTime ServerTime { get; set; }
    }
}

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace StockFlow.ViewModels
{
    public class DailyRevenueViewModel
    {
        [Display(Name = "Sale Date")]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}")]
        public DateTime SaleDate { get; set; }

        [Display(Name = "Total Transactions")]
        public int TotalTransactions { get; set; }

        [Display(Name = "Total Items Sold")]
        public int TotalItemsSold { get; set; }

        [Display(Name = "Total Revenue")]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal TotalRevenue { get; set; }

        [Display(Name = "Average Transaction Value")]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        public decimal AverageTransactionValue { get; set; }
    }

    public class DailyRevenueReportViewModel
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public List<DailyRevenueViewModel> Rows { get; set; } = new List<DailyRevenueViewModel>();
        public decimal TotalRevenue { get; set; }
        public int TotalTransactions { get; set; }
        public int TotalItemsSold { get; set; }
        public decimal OverallAverageTransaction { get; set; }
    }
}

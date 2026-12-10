using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace StockFlow.ViewModels
{
    public class SaleViewModel
    {
        public SaleViewModel()
        {
            SaleDate = DateTime.Now;
            PaymentMethod = "Credit Card";
            PaymentStatus = "Paid";
            Items = new List<SaleItemViewModel>();
            AvailableProducts = new List<SaleProductOptionViewModel>();
        }

        [Required(ErrorMessage = "Customer name is required.")]
        [StringLength(150, MinimumLength = 2, ErrorMessage = "Customer name must be between 2 and 150 characters.")]
        [Display(Name = "Customer Name")]
        public string CustomerName { get; set; }

        [Required(ErrorMessage = "Sale date is required.")]
        [DataType(DataType.DateTime)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-ddTHH:mm}", ApplyFormatInEditMode = true)]
        [Display(Name = "Sale Date")]
        public DateTime SaleDate { get; set; }

        [Range(typeof(decimal), "0.00", "99999999.99", ErrorMessage = "Discount cannot be negative.")]
        [Display(Name = "Discount ($)")]
        public decimal Discount { get; set; }

        [Range(typeof(decimal), "0.00", "99999999.99", ErrorMessage = "Tax cannot be negative.")]
        [Display(Name = "Tax ($)")]
        public decimal Tax { get; set; }

        [Required(ErrorMessage = "Payment method is required.")]
        [StringLength(50)]
        [Display(Name = "Payment Method")]
        public string PaymentMethod { get; set; }

        [Required(ErrorMessage = "Payment status is required.")]
        [StringLength(30)]
        [Display(Name = "Payment Status")]
        public string PaymentStatus { get; set; }

        public List<SaleItemViewModel> Items { get; set; }

        public List<SaleProductOptionViewModel> AvailableProducts { get; set; }
    }

    public class SaleProductOptionViewModel
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string SKU { get; set; }
        public string Category { get; set; }
        public decimal UnitPrice { get; set; }
        public int StockQuantity { get; set; }
        public int ReorderLevel { get; set; }
    }

    public class SaleIndexViewModel
    {
        public SaleIndexViewModel()
        {
            Sales = new List<Models.Sale>();
        }

        public string Search { get; set; }
        public string PaymentMethod { get; set; }
        public string PaymentStatus { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }

        public List<Models.Sale> Sales { get; set; }
        public List<string> PaymentMethods { get; set; } = new List<string>();
        public decimal FilteredTotalRevenue { get; set; }
        public int FilteredTotalCount { get; set; }
    }
}

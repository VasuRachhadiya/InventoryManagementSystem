using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StockFlow.Models
{
    [Table("Sales")]
    public class Sale
    {
        [Key]
        public int SaleId { get; set; }

        [Required(ErrorMessage = "Invoice number is required.")]
        [StringLength(40)]
        [Index("IX_Sales_InvoiceNumber", IsUnique = true)]
        [Display(Name = "Invoice Number")]
        public string InvoiceNumber { get; set; }

        [Required(ErrorMessage = "Customer name is required.")]
        [StringLength(150, MinimumLength = 2, ErrorMessage = "Customer name must be between 2 and 150 characters.")]
        [Display(Name = "Customer Name")]
        public string CustomerName { get; set; }

        [Required(ErrorMessage = "Sale date is required.")]
        [DataType(DataType.DateTime)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd HH:mm}", ApplyFormatInEditMode = true)]
        [Display(Name = "Sale Date")]
        public DateTime SaleDate { get; set; }

        [Required]
        [Range(typeof(decimal), "0.00", "99999999.99", ErrorMessage = "Subtotal cannot be negative.")]
        [DataType(DataType.Currency)]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        [Display(Name = "Subtotal")]
        public decimal SubTotal { get; set; }

        [Required]
        [Range(typeof(decimal), "0.00", "99999999.99", ErrorMessage = "Discount cannot be negative.")]
        [DataType(DataType.Currency)]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        [Display(Name = "Discount")]
        public decimal Discount { get; set; }

        [Required]
        [Range(typeof(decimal), "0.00", "99999999.99", ErrorMessage = "Tax cannot be negative.")]
        [DataType(DataType.Currency)]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        [Display(Name = "Tax")]
        public decimal Tax { get; set; }

        [Required]
        [Range(typeof(decimal), "0.00", "99999999.99", ErrorMessage = "Grand total cannot be negative.")]
        [DataType(DataType.Currency)]
        [DisplayFormat(DataFormatString = "{0:C2}")]
        [Display(Name = "Grand Total")]
        public decimal GrandTotal { get; set; }

        [Required(ErrorMessage = "Payment method is required.")]
        [StringLength(50)]
        [Display(Name = "Payment Method")]
        public string PaymentMethod { get; set; }

        [Required(ErrorMessage = "Payment status is required.")]
        [StringLength(30)]
        [Display(Name = "Payment Status")]
        public string PaymentStatus { get; set; }

        public virtual ICollection<SaleItem> SaleItems { get; set; } = new HashSet<SaleItem>();
    }
}

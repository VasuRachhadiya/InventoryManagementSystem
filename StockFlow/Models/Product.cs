using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StockFlow.Models
{
    [Table("Products")]
    public class Product
    {
        [Key]
        public int ProductId { get; set; }

        [Required(ErrorMessage = "Product name is required.")]
        [StringLength(150, MinimumLength = 2, ErrorMessage = "Product name must be between 2 and 150 characters.")]
        [Display(Name = "Product Name")]
        public string ProductName { get; set; }

        [Required(ErrorMessage = "SKU is required.")]
        [StringLength(50, MinimumLength = 2, ErrorMessage = "SKU must be between 2 and 50 characters.")]
        [RegularExpression(@"^[A-Za-z0-9\-_]+$", ErrorMessage = "SKU may only contain letters, numbers, hyphens, and underscores.")]
        [Index("IX_Products_SKU", IsUnique = true)]
        [Display(Name = "SKU")]
        public string SKU { get; set; }

        [StringLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        [DataType(DataType.MultilineText)]
        [Display(Name = "Description")]
        public string Description { get; set; }

        [Required(ErrorMessage = "Category is required.")]
        [StringLength(80, MinimumLength = 2, ErrorMessage = "Category must be between 2 and 80 characters.")]
        [Display(Name = "Category")]
        public string Category { get; set; }

        [Required(ErrorMessage = "Unit price is required.")]
        [Range(typeof(decimal), "0.01", "9999999.99", ErrorMessage = "Unit price must be between $0.01 and $9,999,999.99.")]
        [DataType(DataType.Currency)]
        [DisplayFormat(DataFormatString = "{0:C2}", ApplyFormatInEditMode = false)]
        [Display(Name = "Unit Price")]
        public decimal UnitPrice { get; set; }

        [Required(ErrorMessage = "Stock quantity is required.")]
        [Range(0, 1000000, ErrorMessage = "Stock quantity must be between 0 and 1,000,000.")]
        [Display(Name = "Stock Quantity")]
        public int StockQuantity { get; set; }

        [Required(ErrorMessage = "Reorder level is required.")]
        [Range(0, 100000, ErrorMessage = "Reorder level must be between 0 and 100,000.")]
        [Display(Name = "Reorder Level")]
        public int ReorderLevel { get; set; }

        [Display(Name = "Created At")]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd HH:mm}")]
        public DateTime CreatedAt { get; set; }

        [Display(Name = "Updated At")]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd HH:mm}")]
        public DateTime UpdatedAt { get; set; }

        public virtual ICollection<SaleItem> SaleItems { get; set; } = new HashSet<SaleItem>();

        [NotMapped]
        public bool IsOutOfStock => StockQuantity <= 0;

        [NotMapped]
        public bool IsLowStock => StockQuantity <= ReorderLevel;
    }
}

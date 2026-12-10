using System.Data.Entity;
using StockFlow.Models;

namespace StockFlow.Data
{
    public class StockFlowDbContext : DbContext
    {
        public StockFlowDbContext()
            : base("name=StockFlowDB")
        {
        }

        public StockFlowDbContext(string nameOrConnectionString)
            : base(nameOrConnectionString)
        {
        }

        public virtual DbSet<Product> Products { get; set; }

        public virtual DbSet<Sale> Sales { get; set; }

        public virtual DbSet<SaleItem> SaleItems { get; set; }

        protected override void OnModelCreating(DbModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            var product = modelBuilder.Entity<Product>();
            product.ToTable("Products");
            product.HasKey(p => p.ProductId);
            product.Property(p => p.ProductName).IsRequired().HasMaxLength(150);
            product.Property(p => p.SKU).IsRequired().HasMaxLength(50);
            product.Property(p => p.Description).HasMaxLength(1000);
            product.Property(p => p.Category).IsRequired().HasMaxLength(80);
            product.Property(p => p.UnitPrice).HasPrecision(18, 2);
            product.Property(p => p.CreatedAt).IsRequired();
            product.Property(p => p.UpdatedAt).IsRequired();

            var sale = modelBuilder.Entity<Sale>();
            sale.ToTable("Sales");
            sale.HasKey(s => s.SaleId);
            sale.Property(s => s.InvoiceNumber).IsRequired().HasMaxLength(40);
            sale.Property(s => s.CustomerName).IsRequired().HasMaxLength(150);
            sale.Property(s => s.SaleDate).IsRequired();
            sale.Property(s => s.SubTotal).HasPrecision(18, 2);
            sale.Property(s => s.Discount).HasPrecision(18, 2);
            sale.Property(s => s.Tax).HasPrecision(18, 2);
            sale.Property(s => s.GrandTotal).HasPrecision(18, 2);
            sale.Property(s => s.PaymentMethod).IsRequired().HasMaxLength(50);
            sale.Property(s => s.PaymentStatus).IsRequired().HasMaxLength(30);

            var saleItem = modelBuilder.Entity<SaleItem>();
            saleItem.ToTable("SaleItems");
            saleItem.HasKey(si => si.SaleItemId);
            saleItem.Property(si => si.UnitPrice).HasPrecision(18, 2);
            saleItem.Property(si => si.TotalPrice).HasPrecision(18, 2);

            saleItem.HasRequired(si => si.Sale)
                .WithMany(s => s.SaleItems)
                .HasForeignKey(si => si.SaleId)
                .WillCascadeOnDelete(true);

            saleItem.HasRequired(si => si.Product)
                .WithMany(p => p.SaleItems)
                .HasForeignKey(si => si.ProductId)
                .WillCascadeOnDelete(false);
        }
    }
}

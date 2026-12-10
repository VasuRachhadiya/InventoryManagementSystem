# StockFlow — Inventory & Sales Management System

A full-stack, database-driven Inventory & Sales Management System built with **ASP.NET MVC 5**, **C#**, **.NET Framework 4.8**, **Entity Framework 6 (Code First)**, **Microsoft SQL Server**, **LINQ to Entities**, **Razor Views**, **Bootstrap 5**, **jQuery**, and **Chart.js**.

---

## Core Capabilities

- **Executive Dashboard (`Home/Index`)**: Live KPI cards (Total Products, Total Sales Revenue, Today's Revenue, Total Transactions, Low Stock Products), Chart.js Daily Revenue & Monthly Sales charts, Top-Selling Products, Low-Stock Alerts, and Recent Transactions — all queried directly from SQL Server.
- **Product Management (`ProductController`)**: Full CRUD with SKU uniqueness validation (case-insensitive + unique SQL index), search by name or SKU, category & stock-status filtering, low-stock / out-of-stock row highlighting, and safe delete protection (blocks deletion if a product appears in historical sales invoices).
- **Transactional Sales Processing (`SaleController` & `SalesService`)**: Multi-line dynamic sales order form with live JavaScript/jQuery line total, subtotal, discount, and tax calculations. On submit, the server **never trusts client-submitted prices or totals**, consolidates duplicate product rows, enforces stock limits, generates unique `INV-YYYYMMDD-XXXX` invoice numbers, records `Sales` and `SaleItems`, and deducts `Products.StockQuantity` atomically inside a `Serializable` SQL Server transaction with full rollback on failure.
- **LINQ-Powered Reporting Engine (`ReportsController`)**:
  - `DailyRevenue`: LINQ `GroupBy()` by date with `Count()`, `Sum()`, and `Average()`.
  - `SalesSummary`: Itemized line-level summary using explicit LINQ `join` queries across `SaleItems`, `Sales`, and `Products`.
  - `ProductSales`: Aggregated unit volume and revenue per product with category & date-range filtering.
  - `MonthlyRevenue`: Aggregated revenue grouped by Year and Month with date-range filtering.
- **Printable Invoices (`Sale/Invoice/{id}`)**: Print-ready invoice layout (`@media print` hides sidebar and navigation controls).
- **System Diagnostics (`Home/Settings`)**: Live database connectivity status, sanitized data source details, applied EF6 migration ID, and entity counts.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Framework | ASP.NET MVC 5.3.0 (.NET Framework 4.8) |
| Language | C# |
| ORM & Migrations | Entity Framework 6.5.2 (Code First + Explicit Migrations) |
| Database | Microsoft SQL Server / SQL Server LocalDB (`StockFlowDB`) |
| Query Engine | LINQ to Entities |
| Frontend | Razor View Engine, HTML5, CSS3, Bootstrap 5.3.3, Bootstrap Icons 1.11.3, jQuery 3.7.1, jQuery Validate, Chart.js 4.4.7 |
| Testing | MSTest 3.6.4 integration tests (`StockFlow.Tests`) |

---

## Project Structure

```text
InventoryManagementSystem/
├── StockFlow.sln
├── .gitignore
├── .gitattributes
├── README.md
├── Database/
│   └── StockFlowDB_Schema.sql            # Exported EF6 T-SQL schema script for SSMS
├── docs/
│   └── DEPLOYMENT.md                     # Windows IIS & Alternative Vercel architecture guide
├── StockFlow/                            # ASP.NET MVC 5 (.NET Framework 4.8) Web Application
│   ├── App_Start/
│   │   ├── FilterConfig.cs
│   │   └── RouteConfig.cs
│   ├── Content/                          # Bootstrap 5, Bootstrap Icons, custom SaaS theme CSS
│   ├── Controllers/
│   │   ├── HomeController.cs
│   │   ├── ProductController.cs
│   │   ├── SaleController.cs
│   │   └── ReportsController.cs
│   ├── Data/
│   │   ├── StockFlowDbContext.cs
│   │   └── SalesService.cs               # Transactional sale processor & stock reconciliation
│   ├── Migrations/
│   │   ├── Configuration.cs              # Idempotent seed data (18 products, 24 sales)
│   │   └── 202612101057181_InitialCreate.cs
│   ├── Models/
│   │   ├── Product.cs
│   │   ├── Sale.cs
│   │   └── SaleItem.cs
│   ├── Properties/
│   │   └── AssemblyInfo.cs
│   ├── Scripts/                          # jQuery, Bootstrap Bundle, Chart.js, sale-form.js
│   ├── ViewModels/
│   │   ├── DailyRevenueViewModel.cs
│   │   ├── DashboardViewModel.cs
│   │   ├── ReportViewModels.cs
│   │   ├── SaleItemViewModel.cs
│   │   └── SaleViewModel.cs
│   ├── Views/
│   │   ├── Home/
│   │   ├── Product/
│   │   ├── Reports/
│   │   ├── Sale/
│   │   └── Shared/
│   ├── Global.asax & Global.asax.cs
│   ├── Web.config                        # Dev LocalDB Windows Auth connection (no secrets)
│   └── Web.Release.config                # Release XDT transform template
└── StockFlow.Tests/                      # Automated MSTest suite against SQL Server LocalDB
    ├── App.config
    ├── InventoryAndSalesTests.cs
    └── StockFlow.Tests.csproj
```

---

## Database Schema (`StockFlowDB`)

- **`Products`**: `ProductId` (PK), `ProductName`, `SKU` (Unique `IX_Products_SKU`), `Description`, `Category`, `UnitPrice` (`decimal(18,2)`), `StockQuantity`, `ReorderLevel`, `CreatedAt`, `UpdatedAt`.
- **`Sales`**: `SaleId` (PK), `InvoiceNumber` (Unique `IX_Sales_InvoiceNumber`), `CustomerName`, `SaleDate`, `SubTotal`, `Discount`, `Tax`, `GrandTotal` (`decimal(18,2)`), `PaymentMethod`, `PaymentStatus`.
- **`SaleItems`**: `SaleItemId` (PK), `SaleId` (FK -> `Sales`, cascade delete), `ProductId` (FK -> `Products`, no cascade delete), `Quantity`, `UnitPrice`, `TotalPrice` (`decimal(18,2)`).

---

## Local Setup & Execution Instructions

### Prerequisites
- Windows 10/11 or Windows Server
- Visual Studio 2022/2026 (ASP.NET and web development workload + .NET Framework 4.8 targeting pack)
- SQL Server LocalDB (`MSSQLLocalDB`) or SQL Server Express / Developer + SSMS

### Option 1: Run in Visual Studio
1. Open `StockFlow.sln` in Visual Studio.
2. Restore NuGet packages (right-click solution -> **Restore NuGet Packages**).
3. Ensure `MSSQLLocalDB` is running (or update `StockFlowDB` in `StockFlow\Web.config` to point to your SQL Server instance using Windows Authentication or local override).
4. Build the solution (`Ctrl+Shift+B`) and press `F5` to launch in IIS Express.
5. On first request, Entity Framework 6 automatically runs `MigrateDatabaseToLatestVersion` and seeds **18 products** across 6 categories and **24 multi-item sales transactions**.

### Option 2: Build & Run via CLI (MSBuild + EF6 + IIS Express)
```powershell
# 1. Restore NuGet packages
nuget restore StockFlow.sln

# 2. Build solution
msbuild StockFlow.sln /p:Configuration=Debug /p:Platform="Any CPU"

# 3. Apply EF6 migrations & seed StockFlowDB
.\packages\EntityFramework.6.5.2\tools\net45\any\ef6.exe database update `
  --assembly .\StockFlow\bin\StockFlow.dll `
  --config .\StockFlow\Web.config

# 4. Run automated integration tests
vstest.console.exe .\StockFlow.Tests\bin\Debug\StockFlow.Tests.dll

# 5. Start IIS Express
"C:\Program Files\IIS Express\iisexpress.exe" /path:"C:\Projects\InventoryManagementSystem\StockFlow" /port:58420 /clr:v4.0
```
Open `http://localhost:58420/` in your browser.

### Inspecting in SQL Server Management Studio (SSMS)
1. Open SSMS and connect to `(localdb)\MSSQLLocalDB` (Windows Authentication) or your configured SQL Server instance.
2. Expand **Databases -> StockFlowDB -> Tables** (`dbo.Products`, `dbo.Sales`, `dbo.SaleItems`).
3. Alternatively, execute `Database\StockFlowDB_Schema.sql` to inspect or provision the schema DDL directly.

---

## GitHub Push Instructions

Secrets, build artifacts (`bin/`, `obj/`, `packages/`), and local `.mdf`/`.env` files are excluded via `.gitignore`.

```bash
git status
git remote add origin https://github.com/<your-username>/stockflow-inventory-mvc5.git
git branch -M main
git push -u origin main
```

---

## Hosting & Deployment Constraint (Windows IIS vs. Vercel)

> **Important Technical Constraint:** Traditional **ASP.NET MVC 5 targeting .NET Framework 4.8** depends on `System.Web` and Windows IIS and **cannot run natively on Vercel** (Vercel executes Linux-based runtimes such as Node.js, Python, Go, Rust, and Bun).

- **Native Production Hosting for this App:** Deploy the ASP.NET MVC 5 application to **Windows IIS**, **Windows Server**, or **Azure App Service (Windows)** paired with Microsoft SQL Server. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for full IIS setup, `Web.Release.config` transformations, and connection string encryption (`aspnet_regiis`).
- **If Vercel Deployment Is Required:** Use the decoupled architecture documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): host a Next.js frontend on **Vercel** communicating over HTTPS with an **ASP.NET Core 8/9 Web API** backend hosted on Azure App Service / Docker / Railway + SQL Server, configured via Vercel environment variables (`BACKEND_API_URL`) and `vercel.ts` API rewrites.

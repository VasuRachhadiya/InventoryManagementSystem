# StockFlow Production Deployment Guide

## 1. Security & Secrets Management

This repository never stores database passwords, API keys, or secrets in Git:
- `StockFlow\Web.config` uses Windows Integrated Security (`Integrated Security=True`) against local `(localdb)\MSSQLLocalDB`.
- `StockFlow\Web.Release.config` contains **placeholder values only** (`YOUR_SQL_SERVER`) and removes `debug="true"`.
- `.gitignore` excludes `*.env`, `.env.*`, `Web.secrets.config`, `connectionStrings.local.config`, `*.mdf`, `*.ldf`, `bin/`, `obj/`, and `packages/`.

---

## 2. Hosting ASP.NET MVC 5 (.NET Framework 4.8) on Windows IIS

Traditional ASP.NET MVC 5 requires Windows IIS (`System.Web`) and cannot run natively on Vercel.

### Step 1: Provision SQL Server Database
1. Connect to your production SQL Server instance in **SSMS**.
2. Create a database named `StockFlowDB` and a least-privilege SQL login or Managed Service Account (`db_datareader`, `db_datawriter`, `db_ddladmin` during migrations).
3. Apply EF6 migrations from a release build:
   ```powershell
   .\packages\EntityFramework.6.5.2\tools\net45\any\ef6.exe database update `
     --assembly .\StockFlow\bin\StockFlow.dll `
     --connection-string "Server=PROD_SQL_SERVER;Database=StockFlowDB;Integrated Security=True;Encrypt=True;TrustServerCertificate=False;MultipleActiveResultSets=True;"
   ```
   Or generate an idempotent SQL script via `ef6.exe database update --script --source 0` and run it in SSMS.

### Step 2: Publish Release Build
```powershell
msbuild StockFlow\StockFlow.csproj /p:Configuration=Release /p:DeployOnBuild=true /p:WebPublishMethod=FileSystem /p:publishUrl=..\publish\StockFlow
```
The compiled IIS package (with `Web.Release.config` transforms applied) is emitted to `publish\StockFlow`.

### Step 3: Configure IIS Site & AppPool
1. Install **.NET Framework 4.8 Runtime** and **IIS ASP.NET 4.8 Feature** on Windows Server.
2. Create an Application Pool named `StockFlowAppPool`:
   - **.NET CLR Version:** `v4.0`
   - **Managed Pipeline Mode:** `Integrated`
3. Create an IIS Website pointing to the published folder (`PublishOutput`), bind HTTPS (`443`) with a valid TLS certificate, and assign `StockFlowAppPool`.
4. Set the production connection string directly in IIS (**Connection Strings** blade -> `StockFlowDB`) or encrypt `<connectionStrings>` in `Web.config` on the server:
   ```cmd
   C:\Windows\Microsoft.NET\Framework64\v4.0.30319\aspnet_regiis.exe -pe "connectionStrings" -app "/StockFlow"
   ```

---

## 3. Alternative Architecture: Vercel Frontend + ASP.NET Core Web API

If hosting on **Vercel** is mandatory, split the monolithic MVC 5 app into a decoupled architecture:

```text
[ Browser ]
    │  HTTPS
    ▼
[ Vercel (Next.js App Router Frontend) ]
    │  Server-side proxy / API rewrites (BACKEND_API_URL + API Key / JWT)
    ▼
[ ASP.NET Core 8/9 Web API (Azure App Service / AWS ECS / Fly.io / Railway) ]
    │  EF Core / SQL Client
    ▼
[ Azure SQL Database / SQL Server ]
```

### API Endpoint Contract Mapping
| StockFlow MVC 5 Action | Decoupled ASP.NET Core Web API Endpoint |
| :--- | :--- |
| `HomeController.Index` | `GET /api/dashboard` |
| `ProductController.Index/Details/Create/Edit/Delete` | `GET/POST/PUT/DELETE /api/products` |
| `SaleController.Index/Details/Create` | `GET/POST /api/sales` (same `Serializable` transaction & server-side pricing) |
| `ReportsController.DailyRevenue` | `GET /api/reports/daily-revenue?startDate=&endDate=` |
| `ReportsController.SalesSummary` | `GET /api/reports/sales-summary?search=&startDate=&endDate=` |
| `ReportsController.ProductSales` | `GET /api/reports/product-sales?category=&startDate=&endDate=` |
| `ReportsController.MonthlyRevenue` | `GET /api/reports/monthly-revenue?startDate=&endDate=` |

### Secure Environment Variables (Vercel Project Settings)
Never commit credentials. Set these in **Vercel Dashboard -> Settings -> Environment Variables** (Preview & Production):
- `BACKEND_API_URL` = `https://api.stockflow.yourdomain.com` (server-side only, never exposed to browser if proxied)
- `API_SERVICE_TOKEN` = `<generated-secret>` (used by Next.js Route Handlers / Server Components when calling the API)
- `NEXT_PUBLIC_APP_NAME` = `StockFlow`

### Example `vercel.ts` Routing Proxy (Next.js Frontend)
```ts
import { routes, type VercelConfig } from '@vercel/config/v1';

export const config: VercelConfig = {
  framework: 'nextjs',
  buildCommand: 'npm run build',
  rewrites: [
    routes.rewrite('/api/backend/(.*)', `${process.env.BACKEND_API_URL}/api/$1`),
  ],
};
```

### Backend CORS & Connectivity Checklist
1. Configure ASP.NET Core `AddCors()` to allow only your exact Vercel production and preview origins (never `*` with credentials).
2. Enforce HTTPS (`UseHttpsRedirection()`) and store the SQL Server connection string in Azure Key Vault / host environment variables (`ConnectionStrings__StockFlowDB`).
3. Connect your GitHub repository to Vercel for automatic preview deployments on pull requests and production deployments on pushes to `main`.

using System.Data.Entity;
using System.Web;
using System.Web.Mvc;
using System.Web.Routing;
using StockFlow.Data;
using StockFlow.Migrations;

namespace StockFlow
{
    public class MvcApplication : HttpApplication
    {
        protected void Application_Start()
        {
            AreaRegistration.RegisterAllAreas();
            FilterConfig.RegisterGlobalFilters(GlobalFilters.Filters);
            RouteConfig.RegisterRoutes(RouteTable.Routes);

            Database.SetInitializer(
                new MigrateDatabaseToLatestVersion<StockFlowDbContext, Configuration>());
        }
    }
}

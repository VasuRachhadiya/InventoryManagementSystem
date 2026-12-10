using System;
using System.Data.Entity;
using System.Linq;
using System.Net;
using System.Web.Mvc;
using StockFlow.Data;
using StockFlow.ViewModels;

namespace StockFlow.Controllers
{
    public class SaleController : Controller
    {
        private readonly StockFlowDbContext _context;
        private readonly SalesService _salesService;

        public SaleController()
            : this(new StockFlowDbContext())
        {
        }

        public SaleController(StockFlowDbContext context)
        {
            _context = context;
            _salesService = new SalesService(_context);
        }

        // GET: Sale
        public ActionResult Index(string search = null, string paymentMethod = null, string paymentStatus = null, DateTime? startDate = null, DateTime? endDate = null)
        {
            var query = _context.Sales.Include(s => s.SaleItems).AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(s => s.InvoiceNumber.Contains(term) || s.CustomerName.Contains(term));
            }

            if (!string.IsNullOrWhiteSpace(paymentMethod))
            {
                var method = paymentMethod.Trim();
                query = query.Where(s => s.PaymentMethod == method);
            }

            if (!string.IsNullOrWhiteSpace(paymentStatus))
            {
                var status = paymentStatus.Trim();
                query = query.Where(s => s.PaymentStatus == status);
            }

            query = SalesService.FilterByDateRange(query, startDate, endDate);

            var sales = query
                .OrderByDescending(s => s.SaleDate)
                .ThenByDescending(s => s.SaleId)
                .ToList();

            var viewModel = new SaleIndexViewModel
            {
                Search = search,
                PaymentMethod = paymentMethod,
                PaymentStatus = paymentStatus,
                StartDate = startDate,
                EndDate = endDate,
                Sales = sales,
                PaymentMethods = _context.Sales
                    .Select(s => s.PaymentMethod)
                    .Distinct()
                    .OrderBy(m => m)
                    .ToList(),
                FilteredTotalCount = sales.Count,
                FilteredTotalRevenue = sales.Sum(s => s.GrandTotal)
            };

            return View(viewModel);
        }

        // GET: Sale/Create
        public ActionResult Create()
        {
            var viewModel = new SaleViewModel
            {
                SaleDate = DateTime.Now,
                PaymentMethod = "Credit Card",
                PaymentStatus = "Paid",
                AvailableProducts = _salesService.GetAvailableProductOptions()
            };
            viewModel.Items.Add(new SaleItemViewModel { Quantity = 1 });

            return View(viewModel);
        }

        // POST: Sale/Create
        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Create(SaleViewModel model)
        {
            if (model == null)
            {
                model = new SaleViewModel();
            }

            if (model.Items == null || model.Items.Count == 0)
            {
                ModelState.AddModelError(string.Empty, "Please add at least one product line item.");
            }

            if (ModelState.IsValid)
            {
                var result = _salesService.ProcessSale(model);
                if (result.Success)
                {
                    TempData["SuccessMessage"] = $"Sale {result.Sale.InvoiceNumber} processed successfully! Inventory has been automatically updated.";
                    return RedirectToAction("Invoice", new { id = result.Sale.SaleId });
                }

                foreach (var error in result.Errors)
                {
                    ModelState.AddModelError(error.FieldKey ?? string.Empty, error.Message);
                }
            }

            model.AvailableProducts = _salesService.GetAvailableProductOptions();
            if (model.Items == null || model.Items.Count == 0)
            {
                model.Items = new System.Collections.Generic.List<SaleItemViewModel>
                {
                    new SaleItemViewModel { Quantity = 1 }
                };
            }

            return View(model);
        }

        // GET: Sale/Details/5
        public ActionResult Details(int? id)
        {
            if (id == null)
            {
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);
            }

            var sale = _context.Sales
                .Include(s => s.SaleItems.Select(si => si.Product))
                .FirstOrDefault(s => s.SaleId == id.Value);

            if (sale == null)
            {
                return HttpNotFound();
            }

            return View(sale);
        }

        // GET: Sale/Invoice/5
        public ActionResult Invoice(int? id)
        {
            if (id == null)
            {
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);
            }

            var sale = _context.Sales
                .Include(s => s.SaleItems.Select(si => si.Product))
                .FirstOrDefault(s => s.SaleId == id.Value);

            if (sale == null)
            {
                return HttpNotFound();
            }

            return View(sale);
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                _context.Dispose();
            }
            base.Dispose(disposing);
        }
    }
}

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QLCF_API.Models;

namespace QLCF_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly QlcfContext _context;

        public DashboardController(QlcfContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetDashboardSummary()
        {
            var now = DateTime.Now;
            var month = now.Month;
            var year = now.Year;

            var totalOrders = await _context.Bills
                .Where(b => b.PaymentDate.HasValue &&
                            b.PaymentDate.Value.Month == month &&
                            b.PaymentDate.Value.Year == year &&
                            b.Status == "Processing")
                .CountAsync();

            var totalRevenue = await _context.Bills
                .Where(b => b.PaymentDate.HasValue &&
                            b.PaymentDate.Value.Month == month &&
                            b.PaymentDate.Value.Year == year &&
                            b.Status == "Processing")
                .SumAsync(b => b.TotalAmount ?? 0);

            return Ok(new { totalOrders, totalRevenue });
        }

        [HttpGet("top-products")]
        public async Task<IActionResult> GetTopProducts()
        {
            var top = await _context.VwOverViews
                .OrderByDescending(v => v.TotalSold)
                .Take(5)
                .ToListAsync();

            return Ok(top);
        }
        [HttpGet]
        public async Task<IActionResult> GetDashboard()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalOrders = await _context.Orders
                .Where(o => o.Status == "Processing")
                .CountAsync();

            var totalProducts = await _context.Products.CountAsync();

            var totalRevenue = await _context.OrderDetails
                .Where(od => od.Order != null && od.Order.Status == "Processing")
                .SumAsync(od => od.Price * od.Quantity);

            return Ok(new
            {
                totalUsers,
                totalOrders,
                totalProducts,
                totalRevenue
            });
        }

        [HttpGet("monthly-revenue")]
        public async Task<IActionResult> GetMonthlyRevenue()
        {
            var monthlyRevenue = await _context.OrderDetails
                .Where(od => od.Order != null &&
                             od.Order.OrderDate.HasValue &&
                             od.Order.Status == "Processing") 
                .GroupBy(od => new
                {
                    Year = od.Order!.OrderDate!.Value.Year,
                    Month = od.Order.OrderDate.Value.Month
                })
                .Select(g => new
                {
                    Year = g.Key.Year,
                    Month = g.Key.Month,
                    TotalRevenue = g.Sum(od => od.Price * od.Quantity)
                })
                .OrderBy(x => x.Year)
                .ThenBy(x => x.Month)
                .ToListAsync();

            var result = monthlyRevenue.Select(x => new
            {
                Month = $"{x.Month:D2}/{x.Year}",
                TotalRevenue = x.TotalRevenue
            });

            return Ok(result);
        }

    }
}

using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QLCF_API.Models;
using System.Text.Json;
using Microsoft.IdentityModel.Tokens;

namespace QLCF_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly QlcfContext _context;

        public OrdersController(QlcfContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            foreach (var o in orders)
            {
                o.OrderDate = o.OrderDate?.ToLocalTime();
            }

            return orders;
        }
        [HttpGet("by-user")]
        public async Task<ActionResult<IEnumerable<Order>>> GetOrdersByUserId([FromQuery] int userId)
        {
            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.OrderDetails)
                    .ThenInclude(od => od.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            foreach (var o in orders)
            {
                o.OrderDate = o.OrderDate?.ToLocalTime();
            }

            return orders;
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> PutOrder(string id, Order order)
        {
            if (id != order.OrderId)
            {
                return BadRequest();
            }

            _context.Entry(order).State = EntityState.Modified;

            foreach (var detail in order.OrderDetails)
            {
                if (detail.OrderDetailId == 0)
                    _context.Entry(detail).State = EntityState.Added;
                else
                    _context.Entry(detail).State = EntityState.Modified;
            }

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!OrderExists(id))
                    return NotFound();
                else
                    throw;
            }

            return NoContent();
        }

        [HttpPost]
        public async Task<ActionResult<Order>> PostOrder(Order order)
        {
            if (order == null || order.OrderDetails == null || !order.OrderDetails.Any())
            {
                return BadRequest("Order không hợp lệ hoặc không có sản phẩm.");
            }

            if (order.UserId != null)
            {
                var user = await _context.Users.FindAsync(order.UserId);
                if (user != null)
                {
                    order.CustomerName = user.FullName;
                    order.CustomerPhone = user.Phone;
                }
            }

            foreach (var detail in order.OrderDetails)
            {
                detail.OrderId = order.OrderId;
                detail.Order = null;
                detail.Product = null;
            }

            _context.Orders.Add(order);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Lỗi máy chủ khi tạo đơn hàng: " + ex.Message);
            }

            var createdOrder = await _context.Orders
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .FirstOrDefaultAsync(o => o.OrderId == order.OrderId);

            if (createdOrder != null)
            {
                createdOrder.OrderDate = createdOrder.OrderDate?.ToLocalTime();
            }

            return CreatedAtAction(nameof(GetOrders), new { id = order.OrderId }, createdOrder);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrder(string id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null)
            {
                return NotFound();
            }

            _context.OrderDetails.RemoveRange(order.OrderDetails);
            _context.Orders.Remove(order);

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(string id, [FromBody] JsonElement data)
        {
            var order = await _context.Orders
                .Include(o => o.Bills)
                .Include(o => o.OrderDetails)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null) return NotFound();

            if (!data.TryGetProperty("status", out var statusElement))
                return BadRequest("Thiếu trường 'status'");

            string newStatus = statusElement.GetString()?.Trim();
            if (string.IsNullOrEmpty(newStatus))
                return BadRequest("Trạng thái không hợp lệ");

            order.Status = newStatus;

            UpdateOrderPaymentStatus(order, newStatus, data);

            await UpdateTableStatusIfNeeded(order.TableId, newStatus);

            await CreateBillIfNeeded(order, newStatus);

            _context.Update(order);
            await _context.SaveChangesAsync();

            return Ok();
        }
        private void UpdateOrderPaymentStatus(Order order, string newStatus, JsonElement data)
        {
            if (string.Equals(newStatus, "Processing", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(newStatus, "Completed", StringComparison.OrdinalIgnoreCase))
            {
                order.IsPaid = true;
            }
            else if (data.TryGetProperty("isPaid", out var isPaidElement))
            {
                order.IsPaid = isPaidElement.GetBoolean();
            }
        }

        private async Task UpdateTableStatusIfNeeded(int? tableId, string newStatus)
        {
            if (!tableId.HasValue) return;

            var table = await _context.Tables.FindAsync(tableId.Value);
            if (table == null) return;

            if (string.Equals(newStatus, "Processing", StringComparison.OrdinalIgnoreCase))
            {
                table.Status = "Occupied";
                _context.Update(table);
            }
            else if ((string.Equals(newStatus, "Completed", StringComparison.OrdinalIgnoreCase) ||
                      string.Equals(newStatus, "Cancelled", StringComparison.OrdinalIgnoreCase)) &&
                     table.Status != "Reserved")
            {
                table.Status = "available";
                _context.Update(table);
            }
        }

        private async Task CreateBillIfNeeded(Order order, string newStatus)
        {
            if (!string.Equals(newStatus, "Processing", StringComparison.OrdinalIgnoreCase)) return;
            if (order.Bills.Any()) return;

            var total = order.OrderDetails?.Sum(d => d.Quantity * d.Price) ?? 0;

            var bill = new Bill
            {
                OrderId = order.OrderId,
                PaymentDate = DateTime.Now,
                TotalAmount = total,
                PaymentMethod = order.PaymentMethod,
            };

            _context.Bills.Add(bill);
        }
        private bool OrderExists(string id)
        {
            return _context.Orders.Any(e => e.OrderId == id);
        }
        [HttpGet("{id}")]
        public async Task<ActionResult<Order>> GetOrder(string id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .Include(o => o.Table)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null)
                return NotFound();

            order.OrderDate = order.OrderDate?.ToLocalTime();
            return order;
        }
    }
}

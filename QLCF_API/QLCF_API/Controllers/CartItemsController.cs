using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QLCF_API.Models;

namespace QLCF_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CartItemsController : ControllerBase
    {
        private readonly QlcfContext _context;

        public CartItemsController(QlcfContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetCartItems([FromQuery] int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "UserId không hợp lệ." });

            var items = await _context.CartItems
                .Where(ci => ci.UserId == userId)
                .Include(ci => ci.Product)
                .ToListAsync();

            return Ok(items);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCartItem(int id, [FromQuery] int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "UserId không hợp lệ." });

            var cartItem = await _context.CartItems
                .Include(ci => ci.Product)
                .FirstOrDefaultAsync(ci => ci.CartItemId == id && ci.UserId == userId);

            if (cartItem == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm trong giỏ." });

            return Ok(cartItem);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart([FromBody] CartItem cartItem)
        {
            if (cartItem.UserId <= 0 || cartItem.ProductId <= 0 || cartItem.Quantity <= 0)
                return BadRequest(new { message = "Dữ liệu không hợp lệ." });

            var product = await _context.Products.FindAsync(cartItem.ProductId);
            if (product == null)
                return NotFound(new { message = "Sản phẩm không tồn tại." });

            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(ci => ci.UserId == cartItem.UserId && ci.ProductId == cartItem.ProductId);

            if (existingItem != null)
            {
                existingItem.Quantity += cartItem.Quantity;
                await _context.SaveChangesAsync();

                await _context.Entry(existingItem).Reference(ci => ci.Product).LoadAsync();
                return Ok(existingItem);
            }

            cartItem.DateAdded = DateTime.Now;
            cartItem.Product = null;

            _context.CartItems.Add(cartItem);
            await _context.SaveChangesAsync();

            await _context.Entry(cartItem).Reference(ci => ci.Product).LoadAsync();

            return CreatedAtAction(nameof(GetCartItem), new { id = cartItem.CartItemId, userId = cartItem.UserId }, cartItem);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCartItem(int id, [FromQuery] int userId, [FromBody] CartItem cartItem)
        {
            if (userId <= 0 || id != cartItem.CartItemId)
                return BadRequest(new { message = "Dữ liệu không hợp lệ." });

            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(ci => ci.CartItemId == id && ci.UserId == userId);

            if (existingItem == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm trong giỏ." });

            if (cartItem.Quantity <= 0)
                return BadRequest(new { message = "Số lượng phải lớn hơn 0." });

            existingItem.Quantity = cartItem.Quantity;

            await _context.SaveChangesAsync();

            await _context.Entry(existingItem).Reference(ci => ci.Product).LoadAsync();

            return Ok(existingItem);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCartItem(int id, [FromQuery] int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "UserId không hợp lệ." });

            var item = await _context.CartItems
                .FirstOrDefaultAsync(ci => ci.CartItemId == id && ci.UserId == userId);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm để xoá." });

            _context.CartItems.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã xoá sản phẩm khỏi giỏ hàng." });
        }

        [HttpDelete("clear/{userId}")]
        public async Task<IActionResult> ClearCart(int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "UserId không hợp lệ." });

            var items = await _context.CartItems
                .Where(ci => ci.UserId == userId)
                .ToListAsync();

            if (!items.Any())
                return NotFound(new { message = "Giỏ hàng trống." });

            _context.CartItems.RemoveRange(items);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã xoá toàn bộ giỏ hàng." });
        }

        [HttpDelete]
        public async Task<IActionResult> ClearAll()
        {
            var items = await _context.CartItems.ToListAsync();
            _context.CartItems.RemoveRange(items);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã xoá tất cả sản phẩm trong hệ thống (dev only)." });
        }
    }
}

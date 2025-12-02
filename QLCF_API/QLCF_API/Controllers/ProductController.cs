using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QLCF_API.Models;

namespace QLCF_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly QlcfContext _context;
        private readonly IWebHostEnvironment _env;

        public ProductController(QlcfContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        {
            try
            {
                return await _context.Products.Include(p => p.Category).ToListAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Status = "Error",
                    Message = "Failed to retrieve products",
                    Error = ex.Message
                });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
            try
            {
                var product = await _context.Products
                    .Include(p => p.Category)
                    .FirstOrDefaultAsync(p => p.ProductId == id);

                if (product == null)
                {
                    return NotFound(new
                    {
                        Status = "Not Found",
                        Message = $"Product with ID {id} not found"
                    });
                }

                return product;
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Status = "Error",
                    Message = $"Failed to retrieve product with ID {id}",
                    Error = ex.Message
                });
            }
        }

        [HttpPost]
        public async Task<ActionResult<Product>> CreateProduct(Product product)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors)
                              .Select(e => e.ErrorMessage).ToList();

                return BadRequest(new
                {
                    Status = "Validation Error",
                    Errors = errors
                });
            }

            try
            {
                _context.Products.Add(product);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetProduct), new { id = product.ProductId }, new
                {
                    Status = "Success",
                    Message = "Product created successfully",
                    Product = product
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Status = "Error",
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, Product product)
        {
            try
            {
                if (id != product.ProductId)
                {
                    return BadRequest(new
                    {
                        Status = "Error",
                        Message = "Product ID mismatch"
                    });
                }

                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        Status = "Validation Error",
                        Errors = ModelState.Values.SelectMany(v => v.Errors)
                    });
                }

                _context.Entry(product).State = EntityState.Modified;

                try
                {
                    await _context.SaveChangesAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    if (!ProductExists(id))
                    {
                        return NotFound(new
                        {
                            Status = "Not Found",
                            Message = $"Product with ID {id} not found"
                        });
                    }
                    else
                    {
                        throw;
                    }
                }

                return Ok(new
                {
                    Status = "Success",
                    Message = "Product updated successfully"
                });
            }
            catch (DbUpdateException ex)
            {
                return BadRequest(new
                {
                    Status = "Database Error",
                    Message = "Failed to update product - possible invalid data",
                    Error = ex.InnerException?.Message ?? ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Status = "Error",
                    Message = $"Failed to update product with ID {id}",
                    Error = ex.Message
                });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            try
            {
                var product = await _context.Products.FindAsync(id);
                if (product == null)
                {
                    return NotFound(new
                    {
                        Status = "Not Found",
                        Message = $"Product with ID {id} not found"
                    });
                }

                _context.Products.Remove(product);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    Status = "Success",
                    Message = "Product deleted successfully"
                });
            }
            catch (DbUpdateException ex)
            {
                return BadRequest(new
                {
                    Status = "Database Error",
                    Message = "Failed to delete product - it may be referenced by other records",
                    Error = ex.InnerException?.Message ?? ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Status = "Error",
                    Message = $"Failed to delete product with ID {id}",
                    Error = ex.Message
                });
            }
        }

        private bool ProductExists(int id)
        {
            return _context.Products.Any(e => e.ProductId == id);
        }
        [HttpPost("upload-image")]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { Status = "Error", Message = "No file uploaded" });

            try
            {
                var uploadsFolder = Path.Combine(_env.WebRootPath, "images");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
                var filePath = Path.Combine(uploadsFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                return Ok(new
                {
                    Status = "Success",
                    FileName = fileName,
                    FilePath = fileName 
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Status = "Error", Message = ex.Message });
            }
        }
    }
}

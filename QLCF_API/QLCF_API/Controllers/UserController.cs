using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QLCF_API.Models;
using System.Text.Json;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;

namespace QLCF_API.Controllers
{
    [ApiController]
    [Route("api/user")]
    public class UserController : ControllerBase
    {
        private readonly QlcfContext _context;
        private readonly IConfiguration _config;

        public UserController(QlcfContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] User request)
        {
            if (request == null)
                return BadRequest(new { message = "Dữ liệu không được để trống." });

            if (string.IsNullOrWhiteSpace(request.UserName) || string.IsNullOrWhiteSpace(request.Password))
                return BadRequest(new { message = "Username và Password là bắt buộc." });

            var validRoles = new[] { "admin", "staff", "customer" };
            if (string.IsNullOrEmpty(request.Role) || !validRoles.Contains(request.Role.ToLower()))
                request.Role = "customer";

            request.FullName ??= string.Empty;
            request.Phone ??= string.Empty;

            if (request.StartDate == null || request.StartDate == DateTime.MinValue)
                request.StartDate = DateTime.Now;

            try
            {
                _context.Users.Add(request);
                await _context.SaveChangesAsync();
                return Ok(new
                {
                    request.UserId,
                    request.UserName,
                    request.FullName,
                    request.Phone,
                    request.Role,
                    request.Address,
                    StartDate = request.StartDate?.ToString("yyyy-MM-dd HH:mm:ss")
                });
            }
            catch (DbUpdateException ex)
            {
                return BadRequest(new
                {
                    message = "Không thể lưu người dùng vào CSDL.",
                    error = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] User login)
        {
            if (string.IsNullOrWhiteSpace(login.UserName) || string.IsNullOrWhiteSpace(login.Password))
                return BadRequest(new { message = "Tên đăng nhập và mật khẩu là bắt buộc." });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserName == login.UserName && u.Password == login.Password);

            if (user == null)
                return Unauthorized(new { message = "Sai tên đăng nhập hoặc mật khẩu." });

            var token = GenerateJwtToken(user);

            return Ok(new
            {
                message = "Đăng nhập thành công.",
                token,
                user = new
                {
                    user.UserId,
                    user.UserName,
                    user.FullName,
                    user.Password,
                    user.Phone,
                    user.Address,
                    user.Role,
                    StartDate = user.StartDate?.ToString("yyyy-MM-dd HH:mm:ss")
                }
            });
        }

        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] JsonElement data)
        {
            if (!data.TryGetProperty("oldPassword", out var oldPassProp) ||
                !data.TryGetProperty("newPassword", out var newPassProp))
                return BadRequest(new { message = "Vui lòng nhập đầy đủ thông tin." });

            var oldPassword = oldPassProp.GetString();
            var newPassword = newPassProp.GetString();

            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized(new { message = "Không xác định được tài khoản." });

            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserName == username);
            if (user == null)
                return NotFound(new { message = "Không tìm thấy người dùng." });

            if (user.Password != oldPassword)
                return BadRequest(new { message = "Mật khẩu hiện tại không đúng." });

            user.Password = newPassword;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đổi mật khẩu thành công." });
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetAllUsers()
        {
            var users = await _context.Users
                .Select(u => new
                {
                    u.UserId,
                    u.UserName,
                    u.FullName,
                    u.Password,
                    u.Phone,
                    u.Address,
                    u.Role,
                    StartDate = u.StartDate.ToString()
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult> GetUserById(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound();

            return Ok(new
            {
                user.UserId,
                user.UserName,
                user.FullName,
                user.Password,
                user.Phone,
                user.Address,
                user.Role,
                StartDate = user.StartDate?.ToString("yyyy-MM-dd HH:mm:ss")
            });
        }

        [HttpGet("username/{username}")]
        public async Task<IActionResult> GetUserByUsername(string username)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserName == username);
            if (user == null)
                return NotFound();

            return Ok(new
            {
                user.UserId,
                user.UserName,
                user.FullName,
                user.Phone,
                user.Address,
                user.Role,
                StartDate = user.StartDate?.ToString("yyyy-MM-dd")
            });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] User updatedUser)
        {
            if (id != updatedUser.UserId)
                return BadRequest();

            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound();

            user.UserName = updatedUser.UserName;
            user.FullName = updatedUser.FullName;
            user.Phone = updatedUser.Phone;
            user.Address = updatedUser.Address;
            user.Role = updatedUser.Role;

            if (!string.IsNullOrWhiteSpace(updatedUser.Password))
            {
                user.Password = updatedUser.Password;
            }
            if (updatedUser.StartDate != null)
            {
                user.StartDate = updatedUser.StartDate;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Cập nhật thành công." });
        }

        [HttpPut("profile/{id:int}")]
        [Authorize]
        public async Task<IActionResult> UpdateProfile(int id, [FromBody] User updatedUser)
        {
            if (updatedUser.UserId != 0 && id != updatedUser.UserId)
                return BadRequest();

            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound();

            user.FullName = updatedUser.FullName;
            user.Phone = updatedUser.Phone;
            user.Address = updatedUser.Address;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Cập nhật hồ sơ thành công." });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound();

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xoá người dùng thành công." });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserName == request.UserName && u.Phone == request.Phone);

            if (user == null)
                return BadRequest("Tên đăng nhập hoặc số điện thoại không đúng");

            if (string.IsNullOrWhiteSpace(request.NewPassword))
                return BadRequest("Mật khẩu mới không được để trống");

            user.Password = request.NewPassword;
            await _context.SaveChangesAsync();

            return Ok("Đặt lại mật khẩu thành công");
        }

        public class ResetPasswordRequest
        {
            public string UserName { get; set; }
            public string Phone { get; set; }
            public string NewPassword { get; set; }
        }


        #region Helper

        private string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Name, user.UserName),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(2),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        #endregion
    }
}

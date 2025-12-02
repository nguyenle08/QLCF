using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QLCF_API.Models;

namespace QLCF_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReservationController : ControllerBase
    {
        private readonly QlcfContext _context;

        public ReservationController(QlcfContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Reservation>>> GetReservations()
        {
            var today = DateTime.Today;
            var allReservations = await _context.Reservations.ToListAsync();
            return Ok(allReservations);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetReservationsByUser(int userId, [FromQuery] DateTime? date)
        {
            var query = _context.Reservations.Where(r => r.UserId == userId);

            if (date.HasValue)
            {
                var dateOnly = date.Value.Date;
                query = query.Where(r => r.ReservationDate.Date == dateOnly);
            }

            var reservations = await query
                .Where(r => r.Status == "pending" || r.Status == "confirmed")
                .OrderByDescending(r => r.ReservationDate)
                .ThenByDescending(r => r.ReservationTime)
                .ToListAsync();

            return Ok(reservations);
        }

        [HttpPost]
        public async Task<IActionResult> CreateReservation([FromBody] Reservation reservation)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (reservation.UserId == null || reservation.UserId <= 0)
                return BadRequest("Thiếu thông tin người dùng.");

            if (reservation.TableId.HasValue)
            {
                var table = await _context.Tables.FindAsync(reservation.TableId.Value);
                if (table == null)
                    return BadRequest("Bàn không tồn tại.");

                if (table.Status != "available")
                    return BadRequest("Bàn đã được đặt hoặc đang sử dụng.");

                table.Status = "reserved";
            }

            reservation.Status = "pending";

            try
            {
                _context.Reservations.Add(reservation);
                await _context.SaveChangesAsync();
                return Ok(reservation);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost("cancel/{id}")]
        public async Task<IActionResult> CancelReservation(int id)
        {
            var reservation = await _context.Reservations.FindAsync(id);
            if (reservation == null)
                return NotFound(new { message = "Không tìm thấy đặt bàn." });

            if (reservation.Status != "pending" && reservation.Status != "confirmed")
                return BadRequest(new { message = "Không thể huỷ đặt bàn ở trạng thái hiện tại." });

            reservation.Status = "cancelled";

            if (reservation.TableId.HasValue)
            {
                var table = await _context.Tables.FindAsync(reservation.TableId.Value);
                if (table != null && table.Status == "reserved")
                    table.Status = "available";
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Huỷ đặt bàn thành công." });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateReservation(int id, [FromBody] Reservation reservation)
        {
            if (id != reservation.ReservationId)
                return BadRequest(new { message = "ID không khớp." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var existReservation = await _context.Reservations.FindAsync(id);
            if (existReservation == null)
                return NotFound(new { message = "Không tìm thấy đặt bàn cần cập nhật." });

            try
            {
                existReservation.ReservationDate = reservation.ReservationDate;
                existReservation.ReservationTime = reservation.ReservationTime;
                existReservation.Guest = reservation.Guest;
                existReservation.Notes = reservation.Notes;
                existReservation.TableId = reservation.TableId;
                existReservation.Status = reservation.Status;

                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ReservationExists(id))
                    return NotFound(new { message = "Đặt bàn không tồn tại." });
                throw;
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReservation(int id)
        {
            var reservation = await _context.Reservations.FindAsync(id);
            if (reservation == null)
                return NotFound(new { message = "Không tìm thấy đặt bàn." });

            if ((reservation.Status == "pending" || reservation.Status == "confirmed") && reservation.TableId.HasValue)
            {
                var table = await _context.Tables.FindAsync(reservation.TableId.Value);
                if (table != null && table.Status == "reserved")
                    table.Status = "available";
            }

            _context.Reservations.Remove(reservation);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("confirm/{id}")]
        public async Task<IActionResult> ConfirmReservation(int id)
        {
            var reservation = await _context.Reservations.FindAsync(id);
            if (reservation == null)
                return NotFound();

            if (reservation.Status == "confirmed")
                return BadRequest("Đặt bàn đã được xác nhận.");

            var table = await _context.Tables.FindAsync(reservation.TableId);
            if (table == null)
                return NotFound("Bàn không tồn tại");

            if (table.Status == "occupied")
                return BadRequest("Bàn đang có người sử dụng");

            reservation.Status = "confirmed";
            table.Status = "reserved";

            await _context.SaveChangesAsync();
            return Ok(new { message = "Xác nhận đặt bàn thành công." });
        }

        private bool ReservationExists(int id)
        {
            return _context.Reservations.Any(e => e.ReservationId == id);
        }
    }
}

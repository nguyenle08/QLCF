using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class Reservation
{
    public int ReservationId { get; set; }

    public int? UserId { get; set; }

    public int? TableId { get; set; }

    [Required]
    public string CustomerName { get; set; } = null!;

    [Phone]
    public string? PhoneNumber { get; set; }

    [Required]
    public DateTime ReservationDate { get; set; }

    [Required]
    public TimeSpan ReservationTime { get; set; }

    public int? Guest { get; set; }

    public string? Notes { get; set; }

    public string Status { get; set; } = "Pending";
   
    [JsonIgnore]
    public virtual Table? Table { get; set; }

    [JsonIgnore]
    public virtual User? User { get; set; }
}

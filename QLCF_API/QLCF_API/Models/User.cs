using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class User
{
    public int UserId { get; set; }

    public string? UserName { get; set; }

    public string? FullName { get; set; }

    public string? Phone { get; set; } = string.Empty;

    public string? Password { get; set; }

    public string Role { get; set; } = "customer";

    public string? Address { get; set; }

    public DateTime? StartDate { get; set; } = DateTime.Now;

    [JsonIgnore]
    public virtual ICollection<Order> Orders { get; set; } = new List<Order>();

    [JsonIgnore]
    public virtual ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();

    [JsonIgnore]
    public virtual ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
}

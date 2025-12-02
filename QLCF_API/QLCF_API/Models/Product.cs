using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class Product
{
    public int ProductId { get; set; }

    public string ProductName { get; set; } = null!;

    public string? Description { get; set; }

    public string? ImageUrl { get; set; }

    public decimal Price { get; set; }

    public int? CategoryId { get; set; }

    [JsonIgnore]
    public virtual ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();
   
    [JsonIgnore]
    public virtual Category? Category { get; set; }

    [JsonIgnore]  // tránh serialize để khỏi vòng lặp
    public virtual ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
}

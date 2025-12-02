using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class CartItem
{
    public int CartItemId { get; set; }

    public int UserId { get; set; }

    public int ProductId { get; set; }

    public int Quantity { get; set; }

    public DateTime? DateAdded { get; set; }

    public virtual Product Product { get; set; } = null!;

    [JsonIgnore]
    public virtual User? User { get; set; } = null!;
}

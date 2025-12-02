using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class Order
{
    public string OrderId { get; set; } 
    public int? UserId { get; set; }

    public int? TableId { get; set; }

    public DateTime? OrderDate { get; set; }

    public string? Status { get; set; }
  

    public string? CustomerName { get; set; }

    public string? CustomerPhone { get; set; }

    public bool? IsPaid { get; set; }

    public string? Note { get; set; }

    public string? PaymentMethod { get; set; }
    [JsonIgnore]
    public virtual ICollection<Bill> Bills { get; set; } = new List<Bill>();

    public virtual ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();

    public virtual Table? Table { get; set; }

 
    public virtual User? User { get; set; }
}

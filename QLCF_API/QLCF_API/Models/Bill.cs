using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class Bill
{
    public int BillId { get; set; }

    public string? OrderId { get; set; }

    public DateTime? PaymentDate { get; set; }

    public decimal? TotalAmount { get; set; }

    public string? PaymentMethod { get; set; }

    public string? Status { get; set; }
    [JsonIgnore]
    public virtual Order? Order { get; set; }
}

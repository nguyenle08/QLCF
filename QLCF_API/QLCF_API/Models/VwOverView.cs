using System;
using System.Collections.Generic;

namespace QLCF_API.Models;

public partial class VwOverView
{
    public int ProductId { get; set; }

    public string ProductName { get; set; } = null!;

    public string? CategoryName { get; set; }

    public int? TotalSold { get; set; }

    public decimal TotalRevenue { get; set; }

    public string? PaymentMonth { get; set; }
}

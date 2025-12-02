using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace QLCF_API.Models;

public partial class OrderDetail
{
    [Key]
    public int OrderDetailId { get; set; }

    public string? OrderId { get; set; } 

    [ForeignKey("OrderId")]
    [JsonIgnore]
    public virtual Order? Order { get; set; }

    [Required]
    public int ProductId { get; set; }

    [ForeignKey("ProductId")]
    [JsonIgnore]
    public virtual Product? Product { get; set; }

    [Required]
    public int Quantity { get; set; }

    [Required]
    public decimal Price { get; set; }
}

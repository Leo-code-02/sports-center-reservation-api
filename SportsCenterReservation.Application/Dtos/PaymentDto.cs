using System;
using System.Collections.Generic;
using System.Text;

using SportsCenterReservation.Domain.Entities;

namespace SportsCenterReservation.Application.Dtos;

public class PaymentCreateDto
{
    public int ReservationId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; } = PaymentMethod.CreditCard;
}

public class PaymentReadDto
{
    public int Id { get; set; }
    public int ReservationId { get; set; }
    public decimal Amount { get; set; }
    public string Method { get; set; } = string.Empty;
    public DateTime PaymentDate { get; set; }
    public string ReservationStatus { get; set; } = string.Empty;
}
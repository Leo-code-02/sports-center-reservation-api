using System;
using System.Collections.Generic;
using System.Text;

namespace SportsCenterReservation.Domain.Exceptions;

public class ReservationException : DomainException
{
    public ReservationException(string message, int statusCode = 400)
        : base(message, statusCode)
    {
    }
}
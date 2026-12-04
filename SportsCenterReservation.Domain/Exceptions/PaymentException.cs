using System;
using System.Collections.Generic;
using System.Text;

namespace SportsCenterReservation.Domain.Exceptions;

public class PaymentException : DomainException
{
    public PaymentException(string message, int statusCode = 400)
        : base(message, statusCode)
    {
    }
}
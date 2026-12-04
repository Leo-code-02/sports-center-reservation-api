using System;
using System.Collections.Generic;
using System.Text;

namespace SportsCenterReservation.Domain.Exceptions;

public class SportsAreaException : DomainException
{
    public SportsAreaException(string message, int statusCode = 400)
        : base(message, statusCode)
    {
    }
}
using System;
using System.Collections.Generic;
using System.Text;
using SportsCenterReservation.Domain.Entities;
using SportsCenterReservation.Domain.Repository;

namespace SportsCenterReservation.Infrastructure.Interfaces;

public interface IPaymentRepository : IBaseRepository<Payment>
{
    Task<IEnumerable<Payment>> GetPaymentsWithReservationAsync();
    Task<Payment?> GetByReservationIdAsync(int reservationId);
}
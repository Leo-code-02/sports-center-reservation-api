using System;
using System.Collections.Generic;
using System.Text;

namespace SportsCenterReservation.Infrastructure.Interfaces;

public interface IUnitOfWork : IDisposable
{
    ISportsAreaRepository SportsAreas { get; }
    IScheduleRepository Schedules { get; }
    IUserRepository Users { get; }
    IReservationRepository Reservations { get; }
    IPaymentRepository Payments { get; }
    Task<int> SaveChangesAsync();
}

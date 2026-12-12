using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using SportsCenterReservation.Domain.Entities;
using SportsCenterReservation.Infrastructure.Context;
using SportsCenterReservation.Infrastructure.Core;
using SportsCenterReservation.Infrastructure.Interfaces;

namespace SportsCenterReservation.Infrastructure.Repositories;

public class PaymentRepository : BaseRepository<Payment>, IPaymentRepository
{
    public PaymentRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<Payment>> GetPaymentsWithReservationAsync()
    {
        return await _dbSet
            .Include(p => p.Reservation)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Payment?> GetByReservationIdAsync(int reservationId)
    {
        return await _dbSet
            .Include(p => p.Reservation)
            .FirstOrDefaultAsync(p => p.ReservationId == reservationId);
    }
}
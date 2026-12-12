using System;
using System.Collections.Generic;
using System.Text;
using SportsCenterReservation.Infrastructure.Context;
using SportsCenterReservation.Infrastructure.Interfaces;


namespace SportsCenterReservation.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;

    public ISportsAreaRepository SportsAreas { get; }
    public IScheduleRepository Schedules { get; }
    public IUserRepository Users { get; }
    public IReservationRepository Reservations { get; }
    public IPaymentRepository Payments { get; }

    public UnitOfWork(
        ApplicationDbContext context,
        ISportsAreaRepository sportsAreas,
        IScheduleRepository schedules,
        IUserRepository users,
        IReservationRepository reservations,
        IPaymentRepository payments)
    {
        _context = context;
        SportsAreas = sportsAreas;
        Schedules = schedules;
        Users = users;
        Reservations = reservations;
        Payments = payments;
    }

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
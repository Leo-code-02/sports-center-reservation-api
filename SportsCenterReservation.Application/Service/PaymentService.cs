using System;
using System.Collections.Generic;
using System.Text;
using SportsCenterReservation.Application.Contract;
using SportsCenterReservation.Application.Core;
using SportsCenterReservation.Application.Dtos;
using SportsCenterReservation.Domain.Entities;
using SportsCenterReservation.Domain.Exceptions;
using SportsCenterReservation.Infrastructure.Interfaces;

namespace SportsCenterReservation.Application.Service;

public class PaymentService : IPaymentService
{
    private readonly IUnitOfWork _unitOfWork;

    public PaymentService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<ServiceResult<IEnumerable<PaymentReadDto>>> GetAllAsync()
    {
        var payments = await _unitOfWork.Payments.GetPaymentsWithReservationAsync();

        var result = payments.Select(p => new PaymentReadDto
        {
            Id = p.Id,
            ReservationId = p.ReservationId,
            Amount = p.Amount,
            Method = p.Method.ToString(),
            PaymentDate = p.PaymentDate,
            ReservationStatus = p.Reservation?.Status.ToString() ?? "Unknown"
        });

        return ServiceResult<IEnumerable<PaymentReadDto>>.Ok(result);
    }

    public async Task<ServiceResult<PaymentReadDto>> GetByIdAsync(int id)
    {
        var payment = await _unitOfWork.Payments.GetByIdAsync(id);
        if (payment is null)
            throw new PaymentException($"Payment with ID {id} was not found.", 404);

        var reservation = await _unitOfWork.Reservations.GetByIdAsync(payment.ReservationId);

        var dto = new PaymentReadDto
        {
            Id = payment.Id,
            ReservationId = payment.ReservationId,
            Amount = payment.Amount,
            Method = payment.Method.ToString(),
            PaymentDate = payment.PaymentDate,
            ReservationStatus = reservation?.Status.ToString() ?? "Unknown"
        };

        return ServiceResult<PaymentReadDto>.Ok(dto);
    }

    public async Task<ServiceResult<PaymentReadDto>> CreateAsync(PaymentCreateDto dto)
    {
        if (dto.Amount <= 0)
            throw new PaymentException("Payment amount must be greater than zero.", 400);

        var reservation = await _unitOfWork.Reservations.GetByIdAsync(dto.ReservationId);
        if (reservation is null)
            throw new PaymentException($"Reservation with ID {dto.ReservationId} was not found.", 404);

        if (reservation.Status == ReservationStatus.Cancelled)
            throw new PaymentException("Cannot register a payment for a cancelled reservation.", 400);

        if (reservation.Status == ReservationStatus.Confirmed)
            throw new PaymentException("This reservation has already been paid and confirmed.", 409);

        if (dto.Amount < reservation.TotalAmount)
            throw new PaymentException(
                $"Insufficient amount. The reservation total is {reservation.TotalAmount:F2}.", 400);

        var payment = new Payment
        {
            ReservationId = dto.ReservationId,
            Amount = dto.Amount,
            Method = dto.Method,
            PaymentDate = DateTime.UtcNow
        };

        await _unitOfWork.Payments.AddAsync(payment);

        reservation.Status = ReservationStatus.Confirmed;
        await _unitOfWork.Reservations.UpdateAsync(reservation);

        await _unitOfWork.SaveChangesAsync();

        var readDto = new PaymentReadDto
        {
            Id = payment.Id,
            ReservationId = payment.ReservationId,
            Amount = payment.Amount,
            Method = payment.Method.ToString(),
            PaymentDate = payment.PaymentDate,
            ReservationStatus = reservation.Status.ToString()
        };

        return ServiceResult<PaymentReadDto>.Ok(readDto, "Payment registered and reservation confirmed.");
    }
}
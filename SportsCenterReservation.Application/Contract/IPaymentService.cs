using System;
using System.Collections.Generic;
using System.Text;
using SportsCenterReservation.Application.Core;
using SportsCenterReservation.Application.Dtos;

namespace SportsCenterReservation.Application.Contract;

public interface IPaymentService
{
    Task<ServiceResult<IEnumerable<PaymentReadDto>>> GetAllAsync();
    Task<ServiceResult<PaymentReadDto>> GetByIdAsync(int id);
    Task<ServiceResult<PaymentReadDto>> CreateAsync(PaymentCreateDto dto);
}
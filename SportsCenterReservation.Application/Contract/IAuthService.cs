using System;
using System.Collections.Generic;
using System.Text;

using SportsCenterReservation.Application.Core;
using SportsCenterReservation.Application.Dtos;

namespace SportsCenterReservation.Application.Contract;

public interface IAuthService
{
    Task<ServiceResult<AuthResponseDto>> RegisterAsync(RegisterRequestDto dto);
    Task<ServiceResult<AuthResponseDto>> LoginAsync(LoginRequestDto dto);
}
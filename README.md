# Sports Center Reservation System

Full-stack web application for managing sports center facilities, schedules, user accounts, reservations, and payments. Built with an **N-Layer Clean Architecture** backend in **.NET 10** and a modern **React + Vite** frontend.

## Architecture & Key Features

### Backend (`.NET 10 Web API`)
* **N-Layer Architecture:** Separated into `Domain`, `Infrastructure`, `Application`, and `Api` projects.
* **Unit of Work & Generic Repository:** Coordinated data access via `IUnitOfWork` / `UnitOfWork` and `IBaseRepository<T>`.
* **Global Exception Handling:** Custom domain exceptions (`SportsAreaException`, `ScheduleException`, `UserException`, `ReservationException`, `PaymentException`) intercepted by `GlobalExceptionMiddleware` returning standardized JSON responses.
* **Security & Role-Based Access Control:** JWT authentication (`JwtBearer`), password hashing with `BCrypt.Net-Next`, and `Admin` / `Client` role protection.
* **Business Rules:** Schedule conflict validation, reservation cancellation, and automatic reservation confirmation (`Pending` -> `Confirmed`) upon payment registration.
* **API Documentation:** Interactive OpenAPI / Swagger UI.

### Frontend (`React + Vite`)
* **Centralized HTTP Client:** Axios instance with automatic JWT request interceptor and `401` session handling.
* **Real-Time Dashboard:** Live KPI cards (active sports areas, registered users, active reservations, and total revenue) plus recent reservations overview.
* **Full CRUD Modules:** Sports Areas, Schedules, Users (Admin only), Reservations, and Payments with search, filtering, and responsive SaaS layout.

## Tech Stack

* **Backend:** C#, ASP.NET Core Web API (.NET 10), Entity Framework Core, SQL Server LocalDB, JWT, BCrypt.
* **Frontend:** React, Vite, Axios, React Router, Lucide React.
* **Tools:** Visual Studio, Git / GitHub.

## Project Structure

```text
sports-center-reservation-api/
├── SportsCenterReservation.Domain/         # Entities, BaseEntity, Custom Exceptions, Interfaces
├── SportsCenterReservation.Infrastructure/ # EF Core DbContext, Migrations, Repositories, UnitOfWork
├── SportsCenterReservation.Application/    # DTOs, Service Contracts, Business Services, ServiceResult
├── SportsCenterReservation.Api/            # Controllers, GlobalExceptionMiddleware, Program.cs
└── client-react/                           # React + Vite Frontend Application
```

## Getting Started

### Prerequisites
* .NET 10 SDK
* SQL Server LocalDB
* Node.js (v20+)

### 1. Run the Backend API
1. Open `SportsCenterReservation.slnx` in Visual Studio.
2. Open the **Package Manager Console** and apply migrations:
   ```powershell
   Update-Database -Project SportsCenterReservation.Infrastructure -StartupProject SportsCenterReservation.Api
   ```
3. Run the API (`Ctrl + F5`).
4. Swagger UI will be available at `https://localhost:7193/swagger`.

### 2. Run the Frontend (`client-react`)
1. Open a terminal inside the `client-react` folder:
   ```powershell
   cd client-react
   npm install
   npm run dev
   ```
2. Open `http://localhost:5173` in your browser.

## Author
**Leandro Leguísamo García** — Software Development Student, ITLA.

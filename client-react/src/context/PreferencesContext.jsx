import { createContext, useContext, useState } from 'react';

const PreferencesContext = createContext();
const USD_RATE = 60;

const TRANSLATIONS = {
    es: {
        navTitle: 'Navegación',
        dashboard: 'Dashboard',
        areas: 'Áreas Deportivas',
        schedules: 'Horarios',
        users: 'Usuarios',
        reservations: 'Reservas',
        payments: 'Pagos',
        darkMode: 'Modo Oscuro',
        lightMode: 'Modo Claro',
        logout: 'Cerrar Sesión',
        adminPanel: 'Panel de Administración',
        memberPortal: 'Mi Portal Deportivo',
        hello: 'Hola',
        adminDashSub: 'Resumen operativo y financiero en tiempo real de Sports Center.',
        clientDashSub: 'Consulta tus reservas activas y explora las instalaciones disponibles.',
        newReservation: 'Nueva Reserva',
        loadingMetrics: 'Cargando métricas en tiempo real...',
        totalRevenue: 'Ingresos Totales Registrados',
        revenueFoot: 'Calculado automáticamente a partir de los pagos confirmados en SQL Server.',
        myActiveReservations: 'Mis Reservas Activas',
        reservationSingular: 'Reserva',
        reservationPlural: 'Reservas',
        clientHeroFoot: 'Gestiona tus horarios o programa una nueva cancha cuando quieras.',
        availableAreas: 'Áreas Disponibles',
        activeReservations: 'Reservas Activas',
        myReservations: 'Mis Reservas',
        registeredUsers: 'Usuarios Registrados',
        demandByArea: 'Demanda por Área Deportiva',
        manageAreas: 'Gestionar Áreas',
        noAreasStats: 'Registra áreas deportivas para visualizar estadísticas.',
        recentActivity: 'Actividad Reciente',
        myRecentReservations: 'Mis Reservas Recientes',
        viewAll: 'Ver todas',
        noReservationsYet: 'Aún no tienes reservas registradas.',
        colId: 'ID',
        colUser: 'Usuario',
        colArea: 'Área',
        colDate: 'Fecha',
        colAmount: 'Monto',
        colStatus: 'Estado',
        colActions: 'Acciones',
        facilities: 'Instalaciones',
        areasSub: 'Espacios disponibles para entrenamiento, torneos y reservas individuales.',
        searchAreaPlaceholder: 'Buscar por nombre o deporte...',
        maxCapacity: 'Máx.',
        people: 'personas',
        available: 'Disponible',
        occupied: 'Reservado',
        full: 'Lleno',
        perHour: '/ h',
        perMonth: '/ mes',
        weeklyPlan: 'Planificación Semanal',
        schedulesTitle: 'Horarios Disponibles',
        schedulesSub: 'Franjas horarias habilitadas por día y por área deportiva.',
        allAreas: 'Todas las áreas deportivas',
        blocks: 'bloque(s)',
        availableSlotsBanner: 'horarios disponibles',
        bookedSlotsBanner: 'con reservas activas',
        courtAgenda: 'Agenda de Canchas',
        reservationsSub: 'Programa nuevas reservas con validación de disponibilidad en tiempo real.',
        selectArea: '1. Selecciona un área...',
        selectSchedule: '2. Selecciona un horario...',
        createReservation: 'Crear Reserva',
        cancel: 'Cancelar',
        pending: 'Pendiente',
        confirmed: 'Confirmada',
        cancelled: 'Cancelada',
        finances: 'Finanzas',
        myPayments: 'Mis Pagos',
        paymentsTitle: 'Pagos y Transacciones',
        myPaymentsTitle: 'Historial de Pagos',
        paymentsSubAdmin: 'Registra cobros de reservas pendientes y audita el historial de ingresos.',
        paymentsSubClient: 'Paga tus reservas pendientes y consulta tus comprobantes registrados.',
        totalCollected: 'Recaudación Acumulada',
        totalPaid: 'Total Pagado',
        transactionsRecorded: 'transacción(es) registrada(s).',
        revenueByMethod: 'Ingresos por Método',
        paymentsCount: 'pagos',
        registerPayment: 'Registrar Pago',
        selectReservation: 'Selecciona una reserva...',
        processPayment: 'Procesar Pago',
        colReservation: 'Reserva',
        colMethod: 'Método',
        colPayDate: 'Fecha de Pago',
        colResStatus: 'Estado Reserva',
    },
    en: {
        navTitle: 'Navigation',
        dashboard: 'Dashboard',
        areas: 'Sports Areas',
        schedules: 'Schedules',
        users: 'Users',
        reservations: 'Reservations',
        payments: 'Payments',
        darkMode: 'Dark Mode',
        lightMode: 'Light Mode',
        logout: 'Sign Out',
        adminPanel: 'Admin Dashboard',
        memberPortal: 'Member Portal',
        hello: 'Hello',
        adminDashSub: 'Real-time operational and financial overview of Sports Center.',
        clientDashSub: 'Check your active bookings and explore available facilities.',
        newReservation: 'New Booking',
        loadingMetrics: 'Loading real-time metrics...',
        totalRevenue: 'Total Recorded Revenue',
        revenueFoot: 'Automatically calculated from confirmed payments in SQL Server.',
        myActiveReservations: 'My Active Bookings',
        reservationSingular: 'Booking',
        reservationPlural: 'Bookings',
        clientHeroFoot: 'Manage your time slots or book a new court anytime.',
        availableAreas: 'Available Areas',
        activeReservations: 'Active Bookings',
        myReservations: 'My Bookings',
        registeredUsers: 'Registered Users',
        demandByArea: 'Demand by Sports Area',
        manageAreas: 'Manage Areas',
        noAreasStats: 'Register sports areas to view statistics.',
        recentActivity: 'Recent Activity',
        myRecentReservations: 'My Recent Bookings',
        viewAll: 'View all',
        noReservationsYet: 'You have no bookings yet.',
        colId: 'ID',
        colUser: 'User',
        colArea: 'Area',
        colDate: 'Date',
        colAmount: 'Amount',
        colStatus: 'Status',
        colActions: 'Actions',
        facilities: 'Facilities',
        areasSub: 'Spaces available for training, tournaments, and individual bookings.',
        searchAreaPlaceholder: 'Search by name or sport...',
        maxCapacity: 'Max.',
        people: 'people',
        available: 'Available',
        occupied: 'Booked',
        full: 'Full',
        perHour: '/ hr',
        perMonth: '/ mo',
        weeklyPlan: 'Weekly Planning',
        schedulesTitle: 'Available Schedules',
        schedulesSub: 'Time slots enabled by day and sports facility.',
        allAreas: 'All sports areas',
        blocks: 'slot(s)',
        availableSlotsBanner: 'available slots',
        bookedSlotsBanner: 'with active bookings',
        courtAgenda: 'Court Schedule',
        reservationsSub: 'Book new sessions with real-time availability validation.',
        selectArea: '1. Select a facility...',
        selectSchedule: '2. Select a time slot...',
        createReservation: 'Create Booking',
        cancel: 'Cancel',
        pending: 'Pending',
        confirmed: 'Confirmed',
        cancelled: 'Cancelled',
        finances: 'Finances',
        myPayments: 'My Payments',
        paymentsTitle: 'Payments & Transactions',
        myPaymentsTitle: 'Payment History',
        paymentsSubAdmin: 'Record pending booking payments and audit revenue history.',
        paymentsSubClient: 'Pay for pending bookings and review your receipts.',
        totalCollected: 'Total Collected',
        totalPaid: 'Total Paid',
        transactionsRecorded: 'transaction(s) recorded.',
        revenueByMethod: 'Revenue by Method',
        paymentsCount: 'payments',
        registerPayment: 'Record Payment',
        selectReservation: 'Select a booking...',
        processPayment: 'Process Payment',
        colReservation: 'Booking',
        colMethod: 'Method',
        colPayDate: 'Payment Date',
        colResStatus: 'Booking Status',
    },
};

export function PreferencesProvider({ children }) {
    const [lang, setLang] = useState(() => {
        const saved = localStorage.getItem('sc-lang');
        if (saved) return saved;
        return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'es';
    });

    const currency = lang === 'en' ? 'USD' : 'DOP';

    const toggleLang = () => {
        const next = lang === 'es' ? 'en' : 'es';
        setLang(next);
        localStorage.setItem('sc-lang', next);
    };

    const formatMoney = (amountInDop) => {
        const numeric = Number(amountInDop || 0);
        const converted = currency === 'USD' ? numeric / USD_RATE : numeric;
        const formatted = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(converted);
        return currency === 'USD' ? `US$ ${formatted}` : `RD$ ${formatted}`;
    };

    const t = (key) => TRANSLATIONS[lang]?.[key] || key;

    return (
        <PreferencesContext.Provider value={{ lang, currency, toggleLang, formatMoney, t }}>
            {children}
        </PreferencesContext.Provider>
    );
}

export const usePreferences = () => useContext(PreferencesContext);
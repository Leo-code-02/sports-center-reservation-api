import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Trophy,
    LayoutDashboard,
    MapPin,
    Clock,
    Users,
    CalendarCheck,
    CreditCard,
    LogOut,
} from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const isAdmin = user?.role === 'Admin';

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-logo">
                    <Trophy size={22} color="#ffffff" />
                </div>
                <div>
                    <span className="brand-title">Sports Center</span>
                    <span className="brand-sub">Reservation System</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                    <LayoutDashboard size={18} /> Dashboard
                </NavLink>
                <NavLink to="/areas" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                    <MapPin size={18} /> Áreas Deportivas
                </NavLink>
                <NavLink to="/schedules" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                    <Clock size={18} /> Horarios
                </NavLink>
                {isAdmin && (
                    <NavLink to="/users" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                        <Users size={18} /> Usuarios
                    </NavLink>
                )}
                <NavLink to="/reservations" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                    <CalendarCheck size={18} /> Reservas
                </NavLink>
                <NavLink to="/payments" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                    <CreditCard size={18} /> Pagos
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="user-avatar">{user?.fullName?.charAt(0).toUpperCase()}</div>
                    <div className="user-info">
                        <span className="user-name">{user?.fullName}</span>
                        <span className="user-role">{user?.role}</span>
                    </div>
                </div>
                <button onClick={logout} className="btn-logout-full">
                    <LogOut size={16} /> Cerrar Sesión
                </button>
            </div>
        </aside>
    );
}
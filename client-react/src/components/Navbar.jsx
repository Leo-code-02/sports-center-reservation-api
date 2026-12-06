import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Trophy, MapPin, Clock, CalendarCheck, CreditCard, LogOut } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Trophy size={24} color="#2563eb" />
                <span>Sports Center</span>
            </div>

            <div className="navbar-links">
                <NavLink to="/areas" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    <MapPin size={18} /> Áreas
                </NavLink>
                <NavLink to="/schedules" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    <Clock size={18} /> Horarios
                </NavLink>
                <NavLink to="/reservations" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    <CalendarCheck size={18} /> Reservas
                </NavLink>
                <NavLink to="/payments" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    <CreditCard size={18} /> Pagos
                </NavLink>
            </div>

            <div className="navbar-user">
                <span className="user-badge">
                    {user.fullName} ({user.role})
                </span>
                <button onClick={logout} className="btn-logout" title="Cerrar sesión">
                    <LogOut size={18} />
                </button>
            </div>
        </nav>
    );
}
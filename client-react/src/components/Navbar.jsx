import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePreferences } from '../context/PreferencesContext';
import {
    Trophy,
    LayoutDashboard,
    MapPin,
    Clock,
    Users,
    CalendarCheck,
    CreditCard,
    LogOut,
    Sun,
    Moon,
    Globe,
    Menu,
    X,
} from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { lang, toggleLang, t } = usePreferences();
    const location = useLocation();
    const isAdmin = user?.role === 'Admin';

    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    return (
        <>
            <header className="mobile-topbar">
                <div className="mobile-brand">
                    <div className="brand-logo">
                        <Trophy size={18} />
                    </div>
                    <div>
                        <span className="brand-title">SPORTS CENTER</span>
                        <span className="brand-sub">Reservation System</span>
                    </div>
                </div>
                <div className="mobile-topbar-actions">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="theme-icon-subtle"
                        aria-label="Toggle theme"
                    >
                        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                    </button>
                    <button
                        type="button"
                        className="mobile-menu-btn"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label="Toggle navigation"
                    >
                        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </header>

            {mobileOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
                <div>
                    <div className="sidebar-brand">
                        <div className="brand-logo">
                            <Trophy size={20} />
                        </div>
                        <div>
                            <span className="brand-title">SPORTS CENTER</span>
                            <span className="brand-sub">Reservation System</span>
                        </div>
                    </div>

                    <span className="sidebar-section-label">{t('navTitle')}</span>
                    <nav className="sidebar-nav">
                        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                            <LayoutDashboard size={18} /> {t('dashboard')}
                        </NavLink>
                        <NavLink to="/areas" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                            <MapPin size={18} /> {t('areas')}
                        </NavLink>
                        <NavLink to="/schedules" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                            <Clock size={18} /> {t('schedules')}
                        </NavLink>
                        {isAdmin && (
                            <NavLink to="/users" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                                <Users size={18} /> {t('users')}
                            </NavLink>
                        )}
                        <NavLink to="/reservations" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                            <CalendarCheck size={18} /> {t('reservations')}
                        </NavLink>
                        <NavLink to="/payments" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
                            <CreditCard size={18} /> {t('payments')}
                        </NavLink>
                    </nav>
                </div>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="user-avatar">{user?.fullName?.charAt(0).toUpperCase()}</div>
                        <div>
                            <span className="user-name">{user?.fullName}</span>
                            <span className="user-role">{user?.role}</span>
                        </div>
                    </div>

                    <button onClick={logout} className="btn-logout-full">
                        <LogOut size={16} /> {t('logout')}
                    </button>

                    <div className="sidebar-utils">
                        <button
                            type="button"
                            onClick={toggleLang}
                            className="lang-subtle-btn"
                        >
                            <Globe size={13} />
                            <span>{lang === 'es' ? 'Español · RD$' : 'English · US$'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="theme-icon-subtle"
                            aria-label="Toggle theme"
                        >
                            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
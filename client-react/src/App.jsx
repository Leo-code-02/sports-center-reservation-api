import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import AuthPage from './pages/AuthPage';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import SportsAreasPage from './pages/SportsAreasPage';
import SchedulesPage from './pages/SchedulesPage';
import UsersPage from './pages/UsersPage';
import ReservationsPage from './pages/ReservationsPage';
import PaymentsPage from './pages/PaymentsPage';
import { PreferencesProvider } from './context/PreferencesContext';

function AppRoutes() {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <AuthPage />;
    }

    return (
        <BrowserRouter>
            <div className="app-shell">
                <Navbar />
                <main className="app-main">
                    <Routes>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/areas" element={<SportsAreasPage />} />
                        <Route path="/schedules" element={<SchedulesPage />} />
                        <Route path="/users" element={<UsersPage />} />
                        <Route path="/reservations" element={<ReservationsPage />} />
                        <Route path="/payments" element={<PaymentsPage />} />
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default function App() {
    return (
        <ThemeProvider>
            <PreferencesProvider>
                <ToastProvider>
                    <AuthProvider>
                        <AppRoutes />
                    </AuthProvider>
                </ToastProvider>
            </PreferencesProvider>
        </ThemeProvider>
    );
}
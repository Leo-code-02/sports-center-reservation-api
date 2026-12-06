import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import SportsAreasPage from './pages/SportsAreasPage';
import SchedulesPage from './pages/SchedulesPage';
import ReservationsPage from './pages/ReservationsPage';
import PaymentsPage from './pages/PaymentsPage';
import UsersPage from './pages/UsersPage';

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
                        <Route path="/reservations" element={<ReservationsPage />} />
                        <Route path="/payments" element={<PaymentsPage />} />
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/users" element={<UsersPage />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
}
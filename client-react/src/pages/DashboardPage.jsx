import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, Users, CalendarCheck, DollarSign, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    const [stats, setStats] = useState({
        areas: 0,
        users: 0,
        activeReservations: 0,
        totalRevenue: 0,
    });
    const [recentReservations, setRecentReservations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                const requests = [
                    api.get('/SportsAreas'),
                    api.get('/Reservations'),
                    api.get('/Payments'),
                ];
                if (isAdmin) requests.push(api.get('/Users'));

                const results = await Promise.all(requests);
                const areas = results[0].data.data || [];
                const reservations = results[1].data.data || [];
                const payments = results[2].data.data || [];
                const users = isAdmin && results[3] ? results[3].data.data || [] : [];

                const activeReservations = reservations.filter(
                    (r) => r.status !== 2 && r.status !== 'Cancelled'
                ).length;

                const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

                setStats({
                    areas: areas.length,
                    users: users.length,
                    activeReservations,
                    totalRevenue,
                });

                setRecentReservations(reservations.slice(-5).reverse());
            } catch (err) {
                console.error('Error cargando métricas del dashboard:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [isAdmin]);

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Panel Principal</h2>
                <p>Resumen en tiempo real de tu centro deportivo, {user?.fullName}.</p>
            </div>

            {loading ? (
                <p>Cargando métricas en tiempo real...</p>
            ) : (
                <>
                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <div className="kpi-icon kpi-blue"><MapPin size={22} /></div>
                            <div>
                                <span className="kpi-label">Áreas Activas</span>
                                <h3 className="kpi-value">{stats.areas}</h3>
                            </div>
                        </div>

                        {isAdmin && (
                            <div className="kpi-card">
                                <div className="kpi-icon kpi-purple"><Users size={22} /></div>
                                <div>
                                    <span className="kpi-label">Usuarios Registrados</span>
                                    <h3 className="kpi-value">{stats.users}</h3>
                                </div>
                            </div>
                        )}

                        <div className="kpi-card">
                            <div className="kpi-icon kpi-amber"><CalendarCheck size={22} /></div>
                            <div>
                                <span className="kpi-label">Reservas Activas</span>
                                <h3 className="kpi-value">{stats.activeReservations}</h3>
                            </div>
                        </div>

                        <div className="kpi-card">
                            <div className="kpi-icon kpi-green"><DollarSign size={22} /></div>
                            <div>
                                <span className="kpi-label">Ingresos por Pagos</span>
                                <h3 className="kpi-value">RD$ {stats.totalRevenue.toLocaleString()}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header-row">
                            <h3>Últimas Reservas</h3>
                            <Link to="/reservations" className="link-inline">
                                Ver todas <ArrowRight size={15} />
                            </Link>
                        </div>

                        {recentReservations.length === 0 ? (
                            <p className="empty-state" style={{ padding: '1rem 0' }}>
                                Aún no hay reservas registradas.
                            </p>
                        ) : (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Usuario</th>
                                            <th>Área</th>
                                            <th>Fecha</th>
                                            <th>Monto</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentReservations.map((r) => (
                                            <tr key={r.id}>
                                                <td>#{r.id}</td>
                                                <td>{r.userName}</td>
                                                <td><strong>{r.sportsAreaName}</strong></td>
                                                <td>{new Date(r.reservationDate).toLocaleDateString()}</td>
                                                <td>RD$ {r.totalAmount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
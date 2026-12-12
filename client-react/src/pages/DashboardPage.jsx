import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { MapPin, Users, CalendarCheck, ArrowRight, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
    const { user } = useAuth();
    const { formatMoney, t } = usePreferences();
    const isAdmin = user?.role === 'Admin';

    const [stats, setStats] = useState({
        areas: 0,
        users: 0,
        activeReservations: 0,
        totalRevenue: 0,
    });
    const [areaDistribution, setAreaDistribution] = useState([]);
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
                const allReservations = results[1].data.data || [];
                const payments = results[2].data.data || [];
                const users = isAdmin && results[3] ? results[3].data.data || [] : [];

                const visibleReservations = isAdmin
                    ? allReservations
                    : allReservations.filter(
                        (r) => r.userId === user?.userId || r.userName === user?.fullName
                    );

                const activeReservations = visibleReservations.filter(
                    (r) => r.status !== 2 && r.status !== 'Cancelled'
                ).length;

                const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

                const countsByArea = areas.map((area) => {
                    const count = allReservations.filter((r) => r.sportsAreaId === area.id).length;
                    return { name: area.name, count };
                });

                setStats({
                    areas: areas.length,
                    users: users.length,
                    activeReservations,
                    totalRevenue,
                });
                setAreaDistribution(countsByArea);
                setRecentReservations(visibleReservations.slice(-5).reverse());
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [isAdmin, user]);

    const maxCount = Math.max(...areaDistribution.map((a) => a.count), 1);

    return (
        <div className="page-container">
            <header className="editorial-header">
                <div>
                    <span className="editorial-kicker">
                        {isAdmin ? t('adminPanel') : t('memberPortal')}
                    </span>
                    <h2>{t('hello')}, {user?.fullName}</h2>
                    <p>{isAdmin ? t('adminDashSub') : t('clientDashSub')}</p>
                </div>
                <Link to="/reservations" className="btn-primary" style={{ textDecoration: 'none' }}>
                    {t('newReservation')} <ArrowRight size={16} />
                </Link>
            </header>

            {loading ? (
                <div className="surface-block empty-state">{t('loadingMetrics')}</div>
            ) : (
                <>
                    <section className="dash-asymmetric">
                        {isAdmin ? (
                            <div className="surface-dark hero-metric">
                                <span className="hero-metric-tag">
                                    <TrendingUp size={15} /> {t('totalRevenue')}
                                </span>
                                <div className="hero-metric-value">
                                    {formatMoney(stats.totalRevenue)}
                                </div>
                                <div className="hero-metric-foot">{t('revenueFoot')}</div>
                            </div>
                        ) : (
                            <div className="surface-dark hero-metric">
                                <span className="hero-metric-tag">
                                    <CalendarCheck size={15} /> {t('myActiveReservations')}
                                </span>
                                <div className="hero-metric-value">
                                    {stats.activeReservations}{' '}
                                    {stats.activeReservations === 1
                                        ? t('reservationSingular')
                                        : t('reservationPlural')}
                                </div>
                                <div className="hero-metric-foot">{t('clientHeroFoot')}</div>
                            </div>
                        )}

                        <div className="sub-metrics-grid">
                            <div className="sub-metric-card">
                                <span className="sub-metric-label">
                                    {t('availableAreas')} <MapPin size={16} />
                                </span>
                                <span className="sub-metric-value">{stats.areas}</span>
                            </div>

                            <div className="sub-metric-card">
                                <span className="sub-metric-label">
                                    {isAdmin ? t('activeReservations') : t('myReservations')}{' '}
                                    <CalendarCheck size={16} />
                                </span>
                                <span className="sub-metric-value">{stats.activeReservations}</span>
                            </div>

                            {isAdmin && (
                                <div className="sub-metric-card wide">
                                    <span className="sub-metric-label">
                                        {t('registeredUsers')} <Users size={16} />
                                    </span>
                                    <span className="sub-metric-value">{stats.users}</span>
                                </div>
                            )}
                        </div>
                    </section>

                    {isAdmin && (
                        <section className="surface-block">
                            <div className="block-title-row">
                                <h3>{t('demandByArea')}</h3>
                                <Link to="/areas" className="link-inline">
                                    {t('manageAreas')} <ArrowRight size={14} />
                                </Link>
                            </div>
                            {areaDistribution.length === 0 ? (
                                <p className="empty-state">{t('noAreasStats')}</p>
                            ) : (
                                <div className="vchart-container">
                                    {areaDistribution.map((item) => (
                                        <div key={item.name} className="vchart-col">
                                            <span className="vchart-value">{item.count}</span>
                                            <div className="vchart-bar-wrap">
                                                <div
                                                    className="vchart-bar"
                                                    style={{
                                                        height: `${item.count > 0 ? Math.max((item.count / maxCount) * 100, 12) : 0
                                                            }%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="vchart-label" title={item.name}>
                                                {item.name}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    <section className="surface-block">
                        <div className="block-title-row">
                            <h3>{isAdmin ? t('recentActivity') : t('myRecentReservations')}</h3>
                            <Link to="/reservations" className="link-inline">
                                {t('viewAll')} <ArrowRight size={14} />
                            </Link>
                        </div>

                        {recentReservations.length === 0 ? (
                            <p className="empty-state">{t('noReservationsYet')}</p>
                        ) : (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>{t('colId')}</th>
                                            {isAdmin && <th>{t('colUser')}</th>}
                                            <th>{t('colArea')}</th>
                                            <th>{t('colDate')}</th>
                                            <th>{t('colAmount')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentReservations.map((r) => (
                                            <tr key={r.id}>
                                                <td>#{r.id}</td>
                                                {isAdmin && <td>{r.userName}</td>}
                                                <td><strong>{r.sportsAreaName}</strong></td>
                                                <td>{new Date(r.reservationDate).toLocaleDateString()}</td>
                                                <td>{formatMoney(r.totalAmount)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}
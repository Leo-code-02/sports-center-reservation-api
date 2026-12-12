import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePreferences } from '../context/PreferencesContext';
import ConfirmModal from '../components/ConfirmModal';
import { CalendarPlus, XCircle, Filter } from 'lucide-react';

const DAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ReservationsPage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const { lang, formatMoney, t } = usePreferences();
    const isAdmin = user?.role === 'Admin';
    const isEn = lang === 'en';
    const shortDays = isEn ? DAYS_EN : DAYS_ES;

    const statusLabels = {
        0: { text: t('pending'), cls: 'badge-warning' },
        1: { text: t('confirmed'), cls: 'badge-success' },
        2: { text: t('cancelled'), cls: 'badge-danger' },
        Pending: { text: t('pending'), cls: 'badge-warning' },
        Confirmed: { text: t('confirmed'), cls: 'badge-success' },
        Cancelled: { text: t('cancelled'), cls: 'badge-danger' },
    };

    const [reservations, setReservations] = useState([]);
    const [areas, setAreas] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [filterAreaId, setFilterAreaId] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancelTarget, setCancelTarget] = useState(null);

    const [form, setForm] = useState({
        sportsAreaId: '',
        scheduleId: '',
        reservationDate: '',
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [resRes, areaRes, schedRes] = await Promise.all([
                api.get('/Reservations'),
                api.get('/SportsAreas'),
                api.get('/Schedules'),
            ]);
            setReservations(resRes.data.data || []);
            setAreas(areaRes.data.data || []);
            setSchedules(schedRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || (isEn ? 'Error loading bookings.' : 'Error al cargar las reservas.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredSchedules = schedules.filter(
        (s) => s.sportsAreaId === Number(form.sportsAreaId)
    );

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/Reservations', {
                userId: user.userId,
                sportsAreaId: Number(form.sportsAreaId),
                scheduleId: Number(form.scheduleId),
                reservationDate: form.reservationDate,
            });
            setForm({ sportsAreaId: '', scheduleId: '', reservationDate: '' });
            showToast(isEn ? 'Booking created successfully.' : 'Reserva creada exitosamente.');
            fetchData();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error creating booking.' : 'Error al crear la reserva.');
            setError(msg);
            showToast(msg, 'error');
        }
    };

    const confirmCancel = async () => {
        if (!cancelTarget) return;
        setError('');
        try {
            await api.delete(`/Reservations/${cancelTarget.id}`);
            showToast(isEn ? `Booking #${cancelTarget.id} cancelled.` : `Reserva #${cancelTarget.id} cancelada.`);
            fetchData();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error cancelling booking.' : 'Error al cancelar la reserva.');
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setCancelTarget(null);
        }
    };

    const roleReservations = isAdmin
        ? reservations
        : reservations.filter(
            (r) => r.userId === user?.userId || r.userName === user?.fullName
        );

    const filteredReservations = roleReservations.filter((r) => {
        const matchArea = filterAreaId ? r.sportsAreaId === Number(filterAreaId) : true;
        const matchDate = filterDate
            ? String(r.reservationDate).slice(0, 10) === filterDate
            : true;
        return matchArea && matchDate;
    });

    return (
        <div className="page-container">
            <header className="editorial-header">
                <div>
                    <span className="editorial-kicker">{t('courtAgenda')}</span>
                    <h2>{isAdmin ? t('reservations') : t('myReservations')}</h2>
                    <p>{t('reservationsSub')}</p>
                </div>
            </header>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleCreate} className="surface-block">
                <div className="block-title-row">
                    <h3>{t('newReservation')}</h3>
                </div>
                <div className="form-grid">
                    <select
                        value={form.sportsAreaId}
                        onChange={(e) =>
                            setForm({ ...form, sportsAreaId: e.target.value, scheduleId: '' })
                        }
                        required
                    >
                        <option value="">{t('selectArea')}</option>
                        {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.name} — {formatMoney(a.hourlyRate)}
                            </option>
                        ))}
                    </select>

                    <select
                        value={form.scheduleId}
                        onChange={(e) => setForm({ ...form, scheduleId: e.target.value })}
                        disabled={!form.sportsAreaId}
                        required
                    >
                        <option value="">{t('selectSchedule')}</option>
                        {filteredSchedules.map((s) => (
                            <option key={s.id} value={s.id}>
                                {shortDays[s.dayOfWeek]} {String(s.startTime).slice(0, 5)} - {String(s.endTime).slice(0, 5)}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={form.reservationDate}
                        onChange={(e) =>
                            setForm({ ...form, reservationDate: e.target.value })
                        }
                        required
                    />
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn-primary">
                        <CalendarPlus size={17} /> {t('createReservation')}
                    </button>
                </div>
            </form>

            <div className="toolbar">
                <div className="search-box">
                    <Filter size={17} color="var(--text-muted)" />
                    <select
                        value={filterAreaId}
                        onChange={(e) => setFilterAreaId(e.target.value)}
                    >
                        <option value="">{t('allAreas')}</option>
                        {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="search-box" style={{ maxWidth: '220px' }}>
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="surface-block empty-state">
                    {isEn ? 'Loading bookings...' : 'Cargando reservas...'}
                </div>
            ) : filteredReservations.length === 0 ? (
                <div className="surface-block empty-state">
                    {isEn ? 'No bookings match the selected filters.' : 'No hay reservas para los filtros seleccionados.'}
                </div>
            ) : (
                <div className="surface-block table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>{t('colId')}</th>
                                {isAdmin && <th>{t('colUser')}</th>}
                                <th>{t('colArea')}</th>
                                <th>{t('colDate')}</th>
                                <th>{t('colAmount')}</th>
                                <th>{t('colStatus')}</th>
                                <th>{t('colActions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredReservations.map((r) => {
                                const badge = statusLabels[r.status] || { text: r.status, cls: '' };
                                const isCancelled = r.status === 2 || r.status === 'Cancelled';
                                return (
                                    <tr key={r.id}>
                                        <td>#{r.id}</td>
                                        {isAdmin && <td>{r.userName}</td>}
                                        <td><strong>{r.sportsAreaName}</strong></td>
                                        <td>{new Date(r.reservationDate).toLocaleDateString()}</td>
                                        <td>{formatMoney(r.totalAmount)}</td>
                                        <td><span className={`status-badge ${badge.cls}`}>{badge.text}</span></td>
                                        <td>
                                            {!isCancelled && (
                                                <button
                                                    onClick={() => setCancelTarget(r)}
                                                    className="btn-cancel-sm"
                                                    title={t('cancel')}
                                                >
                                                    <XCircle size={14} /> {t('cancel')}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <ConfirmModal
                isOpen={!!cancelTarget}
                title={isEn ? 'Cancel booking' : 'Cancelar reserva'}
                message={
                    isEn
                        ? `Are you sure you want to cancel booking #${cancelTarget?.id} at ${cancelTarget?.sportsAreaName}?`
                        : `¿Seguro que deseas cancelar la reserva #${cancelTarget?.id} en ${cancelTarget?.sportsAreaName}?`
                }
                confirmText={isEn ? 'Cancel Booking' : 'Cancelar Reserva'}
                onConfirm={confirmCancel}
                onCancel={() => setCancelTarget(null)}
            />
        </div>
    );
}
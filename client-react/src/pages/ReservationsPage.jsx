import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { CalendarPlus, XCircle } from 'lucide-react';

const STATUS_LABELS = {
    0: { text: 'Pendiente', cls: 'badge-warning' },
    1: { text: 'Confirmada', cls: 'badge-success' },
    2: { text: 'Cancelada', cls: 'badge-danger' },
    Pending: { text: 'Pendiente', cls: 'badge-warning' },
    Confirmed: { text: 'Confirmada', cls: 'badge-success' },
    Cancelled: { text: 'Cancelada', cls: 'badge-danger' },
};

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function ReservationsPage() {
    const { user } = useAuth();

    const [reservations, setReservations] = useState([]);
    const [areas, setAreas] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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
            setError(err.response?.data?.message || 'Error al cargar las reservas.');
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
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al crear la reserva.');
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm('¿Seguro que deseas cancelar esta reserva?')) return;
        setError('');
        try {
            await api.delete(`/Reservations/${id}`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al cancelar la reserva.');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Reservas</h2>
                <p>Crea nuevas reservas de canchas y administra su estado.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleCreate} className="card">
                <h3>Nueva Reserva</h3>
                <div className="form-grid">
                    <select
                        value={form.sportsAreaId}
                        onChange={(e) =>
                            setForm({ ...form, sportsAreaId: e.target.value, scheduleId: '' })
                        }
                        required
                    >
                        <option value="">1. Selecciona un área...</option>
                        {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.name} — RD$ {a.hourlyRate}/h
                            </option>
                        ))}
                    </select>

                    <select
                        value={form.scheduleId}
                        onChange={(e) => setForm({ ...form, scheduleId: e.target.value })}
                        disabled={!form.sportsAreaId}
                        required
                    >
                        <option value="">2. Selecciona un horario...</option>
                        {filteredSchedules.map((s) => (
                            <option key={s.id} value={s.id}>
                                {DAYS[s.dayOfWeek]} {s.startTime} - {s.endTime}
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
                <button type="submit" className="btn-primary" style={{ maxWidth: '220px', marginTop: '1rem' }}>
                    <CalendarPlus size={18} /> Crear Reserva
                </button>
            </form>

            {loading ? (
                <p>Cargando reservas...</p>
            ) : reservations.length === 0 ? (
                <div className="card empty-state">No hay reservas registradas aún.</div>
            ) : (
                <div className="card table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Usuario</th>
                                <th>Área</th>
                                <th>Fecha</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reservations.map((r) => {
                                const badge = STATUS_LABELS[r.status] || { text: r.status, cls: '' };
                                const isCancelled = r.status === 2 || r.status === 'Cancelled';
                                return (
                                    <tr key={r.id}>
                                        <td>#{r.id}</td>
                                        <td>{r.userName}</td>
                                        <td><strong>{r.sportsAreaName}</strong></td>
                                        <td>{new Date(r.reservationDate).toLocaleDateString()}</td>
                                        <td>RD$ {r.totalAmount}</td>
                                        <td><span className={`status-badge ${badge.cls}`}>{badge.text}</span></td>
                                        <td>
                                            {!isCancelled && (
                                                <button
                                                    onClick={() => handleCancel(r.id)}
                                                    className="btn-cancel-sm"
                                                    title="Cancelar reserva"
                                                >
                                                    <XCircle size={15} /> Cancelar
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
        </div>
    );
}
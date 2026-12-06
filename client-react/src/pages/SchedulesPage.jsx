import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Trash2, Clock } from 'lucide-react';

const DAYS = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
];

export default function SchedulesPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    const [schedules, setSchedules] = useState([]);
    const [areas, setAreas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        sportsAreaId: '',
        dayOfWeek: '1',
        startTime: '08:00',
        endTime: '10:00',
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [schedRes, areaRes] = await Promise.all([
                api.get('/Schedules'),
                api.get('/SportsAreas'),
            ]);
            setSchedules(schedRes.data.data || []);
            setAreas(areaRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al cargar los horarios.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getAreaName = (id) => {
        const found = areas.find((a) => a.id === id);
        return found ? found.name : `Área #${id}`;
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/Schedules', {
                sportsAreaId: Number(form.sportsAreaId),
                dayOfWeek: Number(form.dayOfWeek),
                startTime: `${form.startTime}:00`,
                endTime: `${form.endTime}:00`,
            });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al crear el horario.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar este horario?')) return;
        try {
            await api.delete(`/Schedules/${id}`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al eliminar el horario.');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Horarios Disponibles</h2>
                <p>Bloques horarios configurados para cada área deportiva.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            {isAdmin && (
                <form onSubmit={handleCreate} className="card">
                    <h3>Nuevo Horario</h3>
                    <div className="form-grid">
                        <select
                            value={form.sportsAreaId}
                            onChange={(e) => setForm({ ...form, sportsAreaId: e.target.value })}
                            required
                        >
                            <option value="">Selecciona un área...</option>
                            {areas.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.name} ({a.sportType})
                                </option>
                            ))}
                        </select>

                        <select
                            value={form.dayOfWeek}
                            onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                        >
                            {DAYS.map((day, idx) => (
                                <option key={idx} value={idx}>
                                    {day}
                                </option>
                            ))}
                        </select>

                        <input
                            type="time"
                            value={form.startTime}
                            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                            required
                        />
                        <input
                            type="time"
                            value={form.endTime}
                            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-primary" style={{ maxWidth: '220px', marginTop: '1rem' }}>
                        <PlusCircle size={18} /> Agregar Horario
                    </button>
                </form>
            )}

            {loading ? (
                <p>Cargando horarios...</p>
            ) : schedules.length === 0 ? (
                <div className="card empty-state">No hay horarios registrados aún.</div>
            ) : (
                <div className="card table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Área Deportiva</th>
                                <th>Día</th>
                                <th>Inicio</th>
                                <th>Fin</th>
                                {isAdmin && <th>Acciones</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {schedules.map((s) => (
                                <tr key={s.id}>
                                    <td>#{s.id}</td>
                                    <td><strong>{getAreaName(s.sportsAreaId)}</strong></td>
                                    <td>{DAYS[s.dayOfWeek] ?? s.dayOfWeek}</td>
                                    <td><Clock size={14} style={{ verticalAlign: 'middle' }} /> {s.startTime}</td>
                                    <td>{s.endTime}</td>
                                    {isAdmin && (
                                        <td>
                                            <button onClick={() => handleDelete(s.id)} className="btn-icon-danger" title="Eliminar">
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
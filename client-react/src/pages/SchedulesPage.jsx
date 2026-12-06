import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Pencil, Trash2, Clock, Filter, X } from 'lucide-react';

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
    const [filterAreaId, setFilterAreaId] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);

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

    const resetForm = () => {
        setEditingId(null);
        setForm({
            sportsAreaId: '',
            dayOfWeek: '1',
            startTime: '08:00',
            endTime: '10:00',
        });
    };

    const normalizeTime = (timeStr) =>
        timeStr.length === 5 ? `${timeStr}:00` : timeStr;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const payload = {
            sportsAreaId: Number(form.sportsAreaId),
            dayOfWeek: Number(form.dayOfWeek),
            startTime: normalizeTime(form.startTime),
            endTime: normalizeTime(form.endTime),
        };

        try {
            if (editingId) {
                await api.put(`/Schedules/${editingId}`, payload);
            } else {
                await api.post('/Schedules', payload);
            }
            resetForm();
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al guardar el horario.');
        }
    };

    const handleEdit = (s) => {
        setEditingId(s.id);
        setForm({
            sportsAreaId: String(s.sportsAreaId),
            dayOfWeek: String(s.dayOfWeek),
            startTime: String(s.startTime).slice(0, 5),
            endTime: String(s.endTime).slice(0, 5),
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar este horario?')) return;
        setError('');
        try {
            await api.delete(`/Schedules/${id}`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al eliminar el horario.');
        }
    };

    const filteredSchedules = filterAreaId
        ? schedules.filter((s) => s.sportsAreaId === Number(filterAreaId))
        : schedules;

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Horarios Disponibles</h2>
                <p>Bloques horarios configurados para cada área deportiva.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            {isAdmin && (
                <form onSubmit={handleSubmit} className="card">
                    <h3>{editingId ? `Editando Horario #${editingId}` : 'Nuevo Horario'}</h3>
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
                    <div className="form-actions">
                        <button type="submit" className="btn-primary" style={{ maxWidth: '220px' }}>
                            <PlusCircle size={18} /> {editingId ? 'Guardar Cambios' : 'Agregar Horario'}
                        </button>
                        {editingId && (
                            <button type="button" onClick={resetForm} className="btn-secondary">
                                <X size={16} /> Cancelar
                            </button>
                        )}
                    </div>
                </form>
            )}

            <div className="toolbar">
                <div className="search-box">
                    <Filter size={17} color="#64748b" />
                    <select
                        value={filterAreaId}
                        onChange={(e) => setFilterAreaId(e.target.value)}
                        style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
                    >
                        <option value="">Todas las áreas deportivas</option>
                        {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.name} ({a.sportType})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <p>Cargando horarios...</p>
            ) : filteredSchedules.length === 0 ? (
                <div className="card empty-state">No hay horarios registrados para este filtro.</div>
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
                            {filteredSchedules.map((s) => (
                                <tr key={s.id}>
                                    <td>#{s.id}</td>
                                    <td><strong>{getAreaName(s.sportsAreaId)}</strong></td>
                                    <td>{DAYS[s.dayOfWeek] ?? s.dayOfWeek}</td>
                                    <td><Clock size={14} style={{ verticalAlign: 'middle' }} /> {s.startTime}</td>
                                    <td>{s.endTime}</td>
                                    {isAdmin && (
                                        <td>
                                            <div className="action-btns">
                                                <button onClick={() => handleEdit(s)} className="btn-icon-edit" title="Editar">
                                                    <Pencil size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(s.id)} className="btn-icon-danger" title="Eliminar">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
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
import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Trash2, Users, DollarSign } from 'lucide-react';

export default function SportsAreasPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    const [areas, setAreas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        name: '',
        sportType: '',
        maxCapacity: '',
        hourlyRate: '',
    });

    const fetchAreas = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/SportsAreas');
            setAreas(data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al cargar las áreas deportivas.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAreas();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/SportsAreas', {
                name: form.name,
                sportType: form.sportType,
                maxCapacity: Number(form.maxCapacity),
                hourlyRate: Number(form.hourlyRate),
            });
            setForm({ name: '', sportType: '', maxCapacity: '', hourlyRate: '' });
            fetchAreas();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al crear el área deportiva.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar esta área deportiva?')) return;
        try {
            await api.delete(`/SportsAreas/${id}`);
            fetchAreas();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al eliminar el área deportiva.');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Áreas Deportivas</h2>
                <p>Consulta las instalaciones disponibles del centro deportivo.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            {isAdmin && (
                <form onSubmit={handleCreate} className="inline-form card">
                    <h3>Nueva Área Deportiva</h3>
                    <div className="form-grid">
                        <input
                            placeholder="Nombre (ej. Cancha Central)"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                        <input
                            placeholder="Deporte (ej. Baloncesto, Fútbol)"
                            value={form.sportType}
                            onChange={(e) => setForm({ ...form, sportType: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            placeholder="Capacidad máx."
                            value={form.maxCapacity}
                            onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            step="0.01"
                            placeholder="Tarifa por hora (RD$)"
                            value={form.hourlyRate}
                            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-primary" style={{ maxWidth: '220px', marginTop: '1rem' }}>
                        <PlusCircle size={18} /> Agregar Área
                    </button>
                </form>
            )}

            {loading ? (
                <p>Cargando áreas deportivas...</p>
            ) : areas.length === 0 ? (
                <div className="card empty-state">No hay áreas deportivas registradas aún.</div>
            ) : (
                <div className="cards-grid">
                    {areas.map((area) => (
                        <div key={area.id} className="card area-card">
                            <div className="area-card-top">
                                <span className="sport-tag">{area.sportType}</span>
                                {isAdmin && (
                                    <button onClick={() => handleDelete(area.id)} className="btn-icon-danger" title="Eliminar">
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                            <h3>{area.name}</h3>
                            <div className="area-meta">
                                <span><Users size={15} /> Máx. {area.maxCapacity} personas</span>
                                <span><DollarSign size={15} /> {area.hourlyRate} / hora</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
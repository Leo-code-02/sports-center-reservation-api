import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Pencil, Trash2, Users, DollarSign, Search, X } from 'lucide-react';

export default function SportsAreasPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    const [areas, setAreas] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);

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

    const resetForm = () => {
        setEditingId(null);
        setForm({ name: '', sportType: '', maxCapacity: '', hourlyRate: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const payload = {
            name: form.name,
            sportType: form.sportType,
            maxCapacity: Number(form.maxCapacity),
            hourlyRate: Number(form.hourlyRate),
        };

        try {
            if (editingId) {
                await api.put(`/SportsAreas/${editingId}`, payload);
            } else {
                await api.post('/SportsAreas', payload);
            }
            resetForm();
            fetchAreas();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al guardar el área deportiva.');
        }
    };

    const handleEdit = (area) => {
        setEditingId(area.id);
        setForm({
            name: area.name,
            sportType: area.sportType,
            maxCapacity: String(area.maxCapacity),
            hourlyRate: String(area.hourlyRate),
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar esta área deportiva?')) return;
        setError('');
        try {
            await api.delete(`/SportsAreas/${id}`);
            fetchAreas();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al eliminar el área deportiva.');
        }
    };

    const filteredAreas = areas.filter((a) => {
        const q = search.toLowerCase();
        return (
            a.name?.toLowerCase().includes(q) ||
            a.sportType?.toLowerCase().includes(q)
        );
    });

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Áreas Deportivas</h2>
                <p>Consulta, filtra y administra las instalaciones del centro deportivo.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            {isAdmin && (
                <form onSubmit={handleSubmit} className="inline-form card">
                    <h3>{editingId ? `Editando Área #${editingId}` : 'Nueva Área Deportiva'}</h3>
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
                            min="1"
                            placeholder="Capacidad máx."
                            value={form.maxCapacity}
                            onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            min="1"
                            step="0.01"
                            placeholder="Tarifa por hora (RD$)"
                            value={form.hourlyRate}
                            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary" style={{ maxWidth: '220px' }}>
                            <PlusCircle size={18} /> {editingId ? 'Guardar Cambios' : 'Agregar Área'}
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
                    <Search size={17} color="#64748b" />
                    <input
                        placeholder="Buscar por nombre o deporte..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <p>Cargando áreas deportivas...</p>
            ) : filteredAreas.length === 0 ? (
                <div className="card empty-state">No se encontraron áreas deportivas.</div>
            ) : (
                <div className="cards-grid">
                    {filteredAreas.map((area) => (
                        <div key={area.id} className="card area-card">
                            <div className="area-card-top">
                                <span className="sport-tag">{area.sportType}</span>
                                {isAdmin && (
                                    <div className="action-btns">
                                        <button onClick={() => handleEdit(area)} className="btn-icon-edit" title="Editar">
                                            <Pencil size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(area.id)} className="btn-icon-danger" title="Eliminar">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <h3>{area.name}</h3>
                            <div className="area-meta">
                                <span><Users size={15} /> Máx. {area.maxCapacity} personas</span>
                                <span><DollarSign size={15} /> RD$ {area.hourlyRate} / hora</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
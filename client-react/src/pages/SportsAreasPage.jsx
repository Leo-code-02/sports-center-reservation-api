import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePreferences } from '../context/PreferencesContext';
import ConfirmModal from '../components/ConfirmModal';
import { PlusCircle, Pencil, Trash2, Users, Search, X } from 'lucide-react';

function getSportImage(sportType = '') {
    const key = sportType.toLowerCase();
    if (key.includes('béisbol') || key.includes('beisbol') || key.includes('baseball')) {
        return 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('baloncesto') || key.includes('basket')) {
        return 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('fútbol') || key.includes('futbol') || key.includes('soccer')) {
        return 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('tenis') || key.includes('tennis') || key.includes('pádel') || key.includes('padel')) {
        return 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('natación') || key.includes('natacion') || key.includes('piscina') || key.includes('swim')) {
        return 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('gimnasio') || key.includes('gym') || key.includes('pesas') || key.includes('crossfit')) {
        return 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('voleibol') || key.includes('volley')) {
        return 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('boxeo') || key.includes('boxing')) {
        return 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('golf')) {
        return 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=900&q=80';
    }
    if (key.includes('atletismo') || key.includes('track') || key.includes('running')) {
        return 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80';
    }
    return 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80';
}

function isMonthlySport(sportType = '') {
    const key = sportType.toLowerCase();
    return (
        key.includes('nataci') ||
        key.includes('piscina') ||
        key.includes('swim') ||
        key.includes('gimnasio') ||
        key.includes('gym') ||
        key.includes('pesas') ||
        key.includes('crossfit') ||
        key.includes('boxeo') ||
        key.includes('boxing') ||
        key.includes('yoga') ||
        key.includes('pilates')
    );
}

function translateSportType(sportType = '', isEn = false) {
    const key = sportType.toLowerCase();
    if (key.includes('baloncesto') || key.includes('basket')) return isEn ? 'Basketball' : 'Baloncesto';
    if (key.includes('fútbol') || key.includes('futbol') || key.includes('soccer')) return isEn ? 'Soccer' : 'Fútbol';
    if (key.includes('béisbol') || key.includes('beisbol') || key.includes('baseball')) return isEn ? 'Baseball' : 'Béisbol';
    if (key.includes('nataci') || key.includes('piscina') || key.includes('swim')) return isEn ? 'Swimming' : 'Natación';
    if (key.includes('voleibol') || key.includes('volley')) return isEn ? 'Volleyball' : 'Voleibol';
    if (key.includes('tenis') || key.includes('tennis')) return isEn ? 'Tennis' : 'Tenis';
    if (key.includes('gimnasio') || key.includes('gym') || key.includes('pesas')) return isEn ? 'Gym' : 'Gimnasio';
    if (key.includes('boxeo') || key.includes('boxing')) return isEn ? 'Boxing' : 'Boxeo';
    if (key.includes('golf')) return 'Golf';
    if (key.includes('atletismo') || key.includes('track') || key.includes('running')) return isEn ? 'Athletics' : 'Atletismo';
    return sportType;
}

export default function SportsAreasPage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const { lang, formatMoney, t } = usePreferences();
    const isAdmin = user?.role === 'Admin';
    const isEn = lang === 'en';

    const [areas, setAreas] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [form, setForm] = useState({
        name: '',
        sportType: '',
        maxCapacity: '',
        hourlyRate: '',
    });

    const fetchAreas = async () => {
        try {
            setLoading(true);
            const [areaRes, resRes] = await Promise.all([
                api.get('/SportsAreas'),
                api.get('/Reservations'),
            ]);
            setAreas(areaRes.data.data || []);
            setReservations(resRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || (isEn ? 'Failed to load sports areas.' : 'Error al cargar las áreas deportivas.'));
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
                showToast(isEn ? 'Sports area updated.' : 'Área deportiva actualizada correctamente.');
            } else {
                await api.post('/SportsAreas', payload);
                showToast(isEn ? 'Sports area created.' : 'Área deportiva creada correctamente.');
            }
            resetForm();
            fetchAreas();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error saving sports area.' : 'Error al guardar el área deportiva.');
            setError(msg);
            showToast(msg, 'error');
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

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await api.delete(`/SportsAreas/${deleteTarget.id}`);
            showToast(isEn ? `"${deleteTarget.name}" deleted.` : `"${deleteTarget.name}" eliminada.`);
            fetchAreas();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error deleting sports area.' : 'Error al eliminar el área deportiva.');
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    const getActiveCount = (areaId) =>
        reservations.filter(
            (r) => r.sportsAreaId === areaId && r.status !== 2 && r.status !== 'Cancelled'
        ).length;

    const filteredAreas = areas.filter((a) => {
        const q = search.toLowerCase();
        return (
            a.name?.toLowerCase().includes(q) ||
            a.sportType?.toLowerCase().includes(q)
        );
    });

    return (
        <div className="page-container">
            <header className="editorial-header">
                <div>
                    <span className="editorial-kicker">{t('facilities')}</span>
                    <h2>{t('areas')}</h2>
                    <p>{t('areasSub')}</p>
                </div>
            </header>

            {error && <div className="error-box">{error}</div>}

            {isAdmin && (
                <form onSubmit={handleSubmit} className="surface-block">
                    <div className="block-title-row">
                        <h3>
                            {editingId
                                ? isEn ? `Editing Area #${editingId}` : `Editando Área #${editingId}`
                                : isEn ? 'Register New Facility' : 'Registrar Nueva Área'}
                        </h3>
                    </div>
                    <div className="form-grid">
                        <input
                            placeholder={isEn ? 'Name (e.g. Central Court)' : 'Nombre (ej. Cancha Central)'}
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                        <input
                            placeholder={isEn ? 'Sport (e.g. Basketball, Gym, Tennis)' : 'Deporte (ej. Baloncesto, Gimnasio, Tenis)'}
                            value={form.sportType}
                            onChange={(e) => setForm({ ...form, sportType: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            min="1"
                            placeholder={isEn ? 'Max capacity' : 'Capacidad máxima'}
                            value={form.maxCapacity}
                            onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            min="1"
                            step="0.01"
                            placeholder={isEn ? 'Base rate (RD$)' : 'Tarifa base (RD$)'}
                            value={form.hourlyRate}
                            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary">
                            <PlusCircle size={17} />{' '}
                            {editingId
                                ? isEn ? 'Save Changes' : 'Guardar Cambios'
                                : isEn ? 'Add Facility' : 'Agregar Área'}
                        </button>
                        {editingId && (
                            <button type="button" onClick={resetForm} className="btn-secondary">
                                <X size={16} /> {t('cancel')}
                            </button>
                        )}
                    </div>
                </form>
            )}

            <div className="toolbar">
                <div className="search-box">
                    <Search size={17} color="var(--text-muted)" />
                    <input
                        placeholder={t('searchAreaPlaceholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="surface-block empty-state">
                    {isEn ? 'Loading sports areas...' : 'Cargando áreas deportivas...'}
                </div>
            ) : filteredAreas.length === 0 ? (
                <div className="surface-block empty-state">
                    {isEn ? 'No sports areas found.' : 'No se encontraron áreas deportivas.'}
                </div>
            ) : (
                <div className="areas-mosaic">
                    {filteredAreas.map((area) => {
                        const activeBookings = getActiveCount(area.id);
                        const isFull = activeBookings >= Number(area.maxCapacity || 1);
                        const unit = isMonthlySport(area.sportType) ? t('perMonth') : (isEn ? '/ day' : '/ día');

                        return (
                            <article key={area.id} className="area-showcase">
                                <div className="area-photo-wrap">
                                    <img src={getSportImage(area.sportType)} alt={area.name} loading="lazy" />
                                    <span className="area-sport-badge">{translateSportType(area.sportType, isEn)}</span>
                                </div>
                                <div className="area-body">
                                    <div>
                                        <div className="area-body-top">
                                            <div>
                                                <h3>{area.name}</h3>
                                                <span
                                                    className={`status-badge ${isFull ? 'badge-danger' : 'badge-success'}`}
                                                    style={{ marginTop: '0.45rem' }}
                                                >
                                                    {isFull ? t('full') : t('available')}
                                                </span>
                                            </div>
                                            {isAdmin && (
                                                <div className="action-btns">
                                                    <button onClick={() => handleEdit(area)} className="btn-icon-edit" title={isEn ? 'Edit' : 'Editar'}>
                                                        <Pencil size={15} />
                                                    </button>
                                                    <button onClick={() => setDeleteTarget(area)} className="btn-icon-danger" title={isEn ? 'Delete' : 'Eliminar'}>
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="area-specs-row">
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                            <Users size={15} /> {t('maxCapacity')} {Number(area.maxCapacity).toLocaleString('en-US')} {t('people')}
                                        </span>
                                        <span className="area-rate">
                                            {formatMoney(area.hourlyRate)} {unit}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <ConfirmModal
                isOpen={!!deleteTarget}
                title={isEn ? 'Delete sports area' : 'Eliminar área deportiva'}
                message={
                    isEn
                        ? `Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`
                        : `¿Seguro que deseas eliminar "${deleteTarget?.name}"? Esta acción no se puede deshacer.`
                }
                confirmText={isEn ? 'Delete' : 'Eliminar'}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
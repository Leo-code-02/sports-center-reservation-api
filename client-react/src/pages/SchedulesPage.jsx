import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePreferences } from '../context/PreferencesContext';
import ConfirmModal from '../components/ConfirmModal';
import { PlusCircle, Pencil, Trash2, Clock, Filter, X, CheckCircle2, CalendarClock } from 'lucide-react';

const DAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function SchedulesPage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const { lang, t } = usePreferences();
    const isAdmin = user?.role === 'Admin';
    const isEn = lang === 'en';
    const days = isEn ? DAYS_EN : DAYS_ES;

    const [schedules, setSchedules] = useState([]);
    const [areas, setAreas] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [filterAreaId, setFilterAreaId] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [form, setForm] = useState({
        sportsAreaId: '',
        dayOfWeek: '1',
        startTime: '08:00',
        endTime: '10:00',
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [schedRes, areaRes, resRes] = await Promise.all([
                api.get('/Schedules'),
                api.get('/SportsAreas'),
                api.get('/Reservations'),
            ]);
            setSchedules(schedRes.data.data || []);
            setAreas(areaRes.data.data || []);
            setReservations(resRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || (isEn ? 'Error loading schedules.' : 'Error al cargar los horarios.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getAreaName = (id) => {
        const found = areas.find((a) => a.id === id);
        return found ? found.name : `#${id}`;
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
        const basePayload = {
            sportsAreaId: Number(form.sportsAreaId),
            startTime: normalizeTime(form.startTime),
            endTime: normalizeTime(form.endTime),
        };

        try {
            if (editingId) {
                await api.put(`/Schedules/${editingId}`, {
                    ...basePayload,
                    dayOfWeek: Number(form.dayOfWeek),
                });
                showToast(isEn ? 'Schedule updated.' : 'Horario actualizado correctamente.');
            } else {
                let daysToCreate = [Number(form.dayOfWeek)];
                if (form.dayOfWeek === 'all') daysToCreate = [0, 1, 2, 3, 4, 5, 6];
                if (form.dayOfWeek === 'weekdays') daysToCreate = [1, 2, 3, 4, 5];
                if (form.dayOfWeek === 'weekend') daysToCreate = [0, 6];

                await Promise.all(
                    daysToCreate.map((day) =>
                        api.post('/Schedules', { ...basePayload, dayOfWeek: day })
                    )
                );
                showToast(
                    isEn
                        ? `${daysToCreate.length} schedule(s) added.`
                        : `${daysToCreate.length} horario(s) agregado(s) correctamente.`
                );
            }
            resetForm();
            fetchData();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error saving schedule.' : 'Error al guardar el horario.');
            setError(msg);
            showToast(msg, 'error');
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

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await api.delete(`/Schedules/${deleteTarget.id}`);
            showToast(isEn ? 'Schedule deleted.' : 'Horario eliminado.');
            fetchData();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error deleting schedule.' : 'Error al eliminar el horario.');
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    const bookedScheduleIds = new Set(
        reservations
            .filter((r) => r.status !== 2 && r.status !== 'Cancelled')
            .map((r) => r.scheduleId)
    );

    const filteredSchedules = filterAreaId
        ? schedules.filter((s) => s.sportsAreaId === Number(filterAreaId))
        : schedules;

    const bookedCount = filteredSchedules.filter((s) => bookedScheduleIds.has(s.id)).length;
    const availableCount = filteredSchedules.length - bookedCount;

    const groupedByDay = days
        .map((dayName, idx) => ({
            dayName,
            slots: filteredSchedules.filter((s) => Number(s.dayOfWeek) === idx),
        }))
        .filter((group) => group.slots.length > 0);

    return (
        <div className="page-container">
            <header className="editorial-header">
                <div>
                    <span className="editorial-kicker">{t('weeklyPlan')}</span>
                    <h2>{t('schedulesTitle')}</h2>
                    <p>{t('schedulesSub')}</p>
                </div>
            </header>

            <div
                className="surface-dark"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    padding: '1rem 1.35rem',
                    marginBottom: '1.5rem',
                }}
            >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <CheckCircle2 size={17} color="var(--color-lime)" />
                    <strong>{availableCount}</strong> {t('availableSlotsBanner')}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <CalendarClock size={17} color="var(--color-orange)" />
                    <strong>{bookedCount}</strong> {t('bookedSlotsBanner')}
                </span>
            </div>

            {error && <div className="error-box">{error}</div>}

            {isAdmin && (
                <form onSubmit={handleSubmit} className="surface-block">
                    <div className="block-title-row">
                        <h3>
                            {editingId
                                ? isEn ? `Editing Schedule #${editingId}` : `Editando Horario #${editingId}`
                                : isEn ? 'Configure New Schedule' : 'Configurar Nuevo Horario'}
                        </h3>
                    </div>
                    <div className="form-grid">
                        <select
                            value={form.sportsAreaId}
                            onChange={(e) => setForm({ ...form, sportsAreaId: e.target.value })}
                            required
                        >
                            <option value="">{isEn ? 'Select a facility...' : 'Selecciona un área...'}</option>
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
                            {!editingId && (
                                <>
                                    <option value="all">{isEn ? 'Every day (Sun–Sat)' : 'Todos los días (Dom–Sáb)'}</option>
                                    <option value="weekdays">{isEn ? 'Weekdays (Mon–Fri)' : 'Lunes a Viernes'}</option>
                                    <option value="weekend">{isEn ? 'Weekend (Sat–Sun)' : 'Fin de semana (Sáb–Dom)'}</option>
                                </>
                            )}
                            {days.map((day, idx) => (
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
                        <button type="submit" className="btn-primary">
                            <PlusCircle size={17} />{' '}
                            {editingId
                                ? isEn ? 'Save Changes' : 'Guardar Cambios'
                                : isEn ? 'Add Schedule' : 'Agregar Horario'}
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
                    <Filter size={17} color="var(--text-muted)" />
                    <select
                        value={filterAreaId}
                        onChange={(e) => setFilterAreaId(e.target.value)}
                    >
                        <option value="">{t('allAreas')}</option>
                        {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.name} ({a.sportType})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="surface-block empty-state">
                    {isEn ? 'Loading schedules...' : 'Cargando horarios...'}
                </div>
            ) : groupedByDay.length === 0 ? (
                <div className="surface-block empty-state">
                    {isEn ? 'No schedules registered for this filter.' : 'No hay horarios registrados para este filtro.'}
                </div>
            ) : (
                <div className="agenda-grid">
                    {groupedByDay.map((group) => (
                        <section key={group.dayName} className="agenda-day-col">
                            <div className="agenda-day-header">
                                <span>{group.dayName}</span>
                                <span className="agenda-count">{group.slots.length} {t('blocks')}</span>
                            </div>
                            {group.slots.map((s) => {
                                const isBooked = bookedScheduleIds.has(s.id);
                                return (
                                    <div key={s.id} className="agenda-slot">
                                        <div>
                                            <div className="agenda-time">
                                                <Clock size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                                                {String(s.startTime).slice(0, 5)} — {String(s.endTime).slice(0, 5)}
                                            </div>
                                            <div className="agenda-area">{getAreaName(s.sportsAreaId)}</div>
                                            <span
                                                className={`status-badge ${isBooked ? 'badge-warning' : 'badge-success'}`}
                                                style={{ marginTop: '0.4rem' }}
                                            >
                                                {isBooked ? t('occupied') : t('available')}
                                            </span>
                                        </div>
                                        {isAdmin && (
                                            <div className="action-btns">
                                                <button onClick={() => handleEdit(s)} className="btn-icon-edit" title={isEn ? 'Edit' : 'Editar'}>
                                                    <Pencil size={14} />
                                                </button>
                                                <button onClick={() => setDeleteTarget(s)} className="btn-icon-danger" title={isEn ? 'Delete' : 'Eliminar'}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </section>
                    ))}
                </div>
            )}

            <ConfirmModal
                isOpen={!!deleteTarget}
                title={isEn ? 'Delete schedule' : 'Eliminar horario'}
                message={
                    isEn
                        ? 'Are you sure you want to delete this time slot? This action cannot be undone.'
                        : '¿Seguro que deseas eliminar este bloque horario? Esta acción no se puede deshacer.'
                }
                confirmText={isEn ? 'Delete' : 'Eliminar'}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
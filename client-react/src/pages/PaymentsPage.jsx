import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePreferences } from '../context/PreferencesContext';
import { CreditCard, DollarSign } from 'lucide-react';

export default function PaymentsPage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const { lang, formatMoney, t } = usePreferences();
    const isAdmin = user?.role === 'Admin';
    const isEn = lang === 'en';

    const methodMeta = {
        CreditCard: { label: isEn ? 'Credit Card' : 'Tarjeta de Crédito', color: '#E68A42' },
        DebitCard: { label: isEn ? 'Debit Card' : 'Tarjeta de Débito', color: '#C5F15A' },
        Cash: { label: isEn ? 'Cash' : 'Efectivo', color: '#3B82F6' },
        BankTransfer: { label: isEn ? 'Bank Transfer' : 'Transferencia', color: '#171A1C' },
    };

    const [payments, setPayments] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        reservationId: '',
        amount: '',
        method: '0',
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [payRes, resRes] = await Promise.all([
                api.get('/Payments'),
                api.get('/Reservations'),
            ]);
            setPayments(payRes.data.data || []);
            setReservations(resRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || (isEn ? 'Error loading payments.' : 'Error al cargar los pagos.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const visibleReservations = isAdmin
        ? reservations
        : reservations.filter(
            (r) => r.userId === user?.userId || r.userName === user?.fullName
        );

    const myReservationIds = new Set(visibleReservations.map((r) => r.id));

    const visiblePayments = isAdmin
        ? payments
        : payments.filter((p) => myReservationIds.has(p.reservationId));

    const handleReservationChange = (resId) => {
        const selected = visibleReservations.find((r) => r.id === Number(resId));
        setForm({
            ...form,
            reservationId: resId,
            amount: selected ? String(selected.totalAmount) : '',
        });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/Payments', {
                reservationId: Number(form.reservationId),
                amount: Number(form.amount),
                method: Number(form.method),
            });
            setForm({ reservationId: '', amount: '', method: '0' });
            showToast(isEn ? 'Payment processed and booking confirmed.' : 'Pago procesado y reserva confirmada.');
            fetchData();
        } catch (err) {
            const msg = err.response?.data?.message || (isEn ? 'Error recording payment.' : 'Error al registrar el pago.');
            setError(msg);
            showToast(msg, 'error');
        }
    };

    const totalCollected = visiblePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const methodTotals = Object.entries(
        visiblePayments.reduce((acc, p) => {
            const key = p.method || 'Cash';
            acc[key] = (acc[key] || 0) + Number(p.amount || 0);
            return acc;
        }, {})
    ).map(([key, amount]) => {
        const meta = methodMeta[key] || { label: key, color: '#858C91' };
        const percent = totalCollected > 0 ? Math.round((amount / totalCollected) * 100) : 0;
        return { key, label: meta.label, color: meta.color, amount, percent };
    });

    let currentDeg = 0;
    const gradientStops = methodTotals.map((m) => {
        const start = currentDeg;
        const deg = totalCollected > 0 ? (m.amount / totalCollected) * 360 : 0;
        currentDeg += deg;
        return `${m.color} ${start}deg ${currentDeg}deg`;
    });

    const pieBackground =
        gradientStops.length > 0
            ? `conic-gradient(${gradientStops.join(', ')})`
            : 'conic-gradient(var(--bg-surface-alt) 0deg 360deg)';

    const translateStatus = (status) => {
        if (status === 'Cancelled') return t('cancelled');
        if (status === 'Pending') return t('pending');
        return t('confirmed');
    };

    return (
        <div className="page-container">
            <header className="editorial-header">
                <div>
                    <span className="editorial-kicker">{isAdmin ? t('finances') : t('myPayments')}</span>
                    <h2>{isAdmin ? t('paymentsTitle') : t('myPaymentsTitle')}</h2>
                    <p>{isAdmin ? t('paymentsSubAdmin') : t('paymentsSubClient')}</p>
                </div>
            </header>

            <section className={isAdmin ? 'finance-grid' : ''}>
                <div
                    className="surface-dark hero-metric"
                    style={{ minHeight: '180px', marginBottom: isAdmin ? '0' : '24px' }}
                >
                    <span className="hero-metric-tag">
                        <DollarSign size={15} /> {isAdmin ? t('totalCollected') : t('totalPaid')}
                    </span>
                    <div className="hero-metric-value">
                        {formatMoney(totalCollected)}
                    </div>
                    <div className="hero-metric-foot">
                        {visiblePayments.length} {t('transactionsRecorded')}
                    </div>
                </div>

                {isAdmin && (
                    <div className="pie-card">
                        <div className="block-title-row" style={{ marginBottom: 0 }}>
                            <h3>{t('revenueByMethod')}</h3>
                        </div>
                        <div className="pie-layout">
                            <div className="pie-chart" style={{ background: pieBackground }}>
                                <div className="pie-hole">
                                    <strong>{visiblePayments.length}</strong>
                                    <span>{t('paymentsCount')}</span>
                                </div>
                            </div>
                            <div className="pie-legend">
                                {methodTotals.length === 0 ? (
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                        {isEn ? 'No movements yet.' : 'Sin movimientos aún.'}
                                    </span>
                                ) : (
                                    methodTotals.map((m) => (
                                        <div key={m.key} className="pie-legend-item">
                                            <span className="pie-legend-left">
                                                <span className="pie-dot" style={{ background: m.color }} />
                                                {m.label}
                                            </span>
                                            <strong>{m.percent}%</strong>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleCreate} className="surface-block">
                <div className="block-title-row">
                    <h3>{t('registerPayment')}</h3>
                </div>
                <div className="form-grid">
                    <select
                        value={form.reservationId}
                        onChange={(e) => handleReservationChange(e.target.value)}
                        required
                    >
                        <option value="">{t('selectReservation')}</option>
                        {visibleReservations
                            .filter((r) => r.status !== 2 && r.status !== 'Cancelled')
                            .map((r) => (
                                <option key={r.id} value={r.id}>
                                    {t('colReservation')} #{r.id} — {r.sportsAreaName} ({formatMoney(r.totalAmount)})
                                </option>
                            ))}
                    </select>

                    <input
                        type="number"
                        step="0.01"
                        placeholder={isEn ? 'Amount (RD$ base)' : 'Monto (RD$)'}
                        value={form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        required
                    />

                    <select
                        value={form.method}
                        onChange={(e) => setForm({ ...form, method: e.target.value })}
                    >
                        <option value="0">{methodMeta.CreditCard.label}</option>
                        <option value="1">{methodMeta.DebitCard.label}</option>
                        <option value="2">{methodMeta.Cash.label}</option>
                        <option value="3">{methodMeta.BankTransfer.label}</option>
                    </select>
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn-primary">
                        <CreditCard size={17} /> {t('processPayment')}
                    </button>
                </div>
            </form>

            {loading ? (
                <div className="surface-block empty-state">
                    {isEn ? 'Loading payments...' : 'Cargando pagos...'}
                </div>
            ) : visiblePayments.length === 0 ? (
                <div className="surface-block empty-state">
                    {isEn ? 'No payments recorded yet.' : 'No hay pagos registrados aún.'}
                </div>
            ) : (
                <div className="surface-block table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>{t('colId')}</th>
                                <th>{t('colReservation')}</th>
                                <th>{t('colAmount')}</th>
                                <th>{t('colMethod')}</th>
                                <th>{t('colPayDate')}</th>
                                <th>{t('colResStatus')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visiblePayments.map((p) => (
                                <tr key={p.id}>
                                    <td>#{p.id}</td>
                                    <td><strong>{t('colReservation')} #{p.reservationId}</strong></td>
                                    <td>{formatMoney(p.amount)}</td>
                                    <td>{methodMeta[p.method]?.label || p.method}</td>
                                    <td>{new Date(p.paymentDate).toLocaleString()}</td>
                                    <td>
                                        <span
                                            className={`status-badge ${p.reservationStatus === 'Cancelled'
                                                    ? 'badge-danger'
                                                    : p.reservationStatus === 'Pending'
                                                        ? 'badge-warning'
                                                        : 'badge-success'
                                                }`}
                                        >
                                            {translateStatus(p.reservationStatus)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
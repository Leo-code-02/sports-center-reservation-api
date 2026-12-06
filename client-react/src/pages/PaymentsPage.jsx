import { useEffect, useState } from 'react';
import api from '../api/axios';
import { CreditCard } from 'lucide-react';

export default function PaymentsPage() {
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
            setError(err.response?.data?.message || 'Error al cargar los pagos.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleReservationChange = (resId) => {
        const selected = reservations.find((r) => r.id === Number(resId));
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
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrar el pago.');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Pagos</h2>
                <p>Registra pagos de reservas y consulta el historial de transacciones.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleCreate} className="card">
                <h3>Registrar Pago</h3>
                <div className="form-grid">
                    <select
                        value={form.reservationId}
                        onChange={(e) => handleReservationChange(e.target.value)}
                        required
                    >
                        <option value="">Selecciona una reserva...</option>
                        {reservations
                            .filter((r) => r.status !== 2 && r.status !== 'Cancelled')
                            .map((r) => (
                                <option key={r.id} value={r.id}>
                                    Reserva #{r.id} — {r.sportsAreaName} (RD$ {r.totalAmount})
                                </option>
                            ))}
                    </select>

                    <input
                        type="number"
                        step="0.01"
                        placeholder="Monto (RD$)"
                        value={form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        required
                    />

                    <select
                        value={form.method}
                        onChange={(e) => setForm({ ...form, method: e.target.value })}
                    >
                        <option value="0">Tarjeta de Crédito</option>
                        <option value="1">Tarjeta de Débito</option>
                        <option value="2">Efectivo</option>
                        <option value="3">Transferencia Bancaria</option>
                    </select>
                </div>
                <button type="submit" className="btn-primary" style={{ maxWidth: '220px', marginTop: '1rem' }}>
                    <CreditCard size={18} /> Procesar Pago
                </button>
            </form>

            {loading ? (
                <p>Cargando pagos...</p>
            ) : payments.length === 0 ? (
                <div className="card empty-state">No hay pagos registrados aún.</div>
            ) : (
                <div className="card table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Reserva</th>
                                <th>Monto</th>
                                <th>Método</th>
                                <th>Fecha de Pago</th>
                                <th>Estado Reserva</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((p) => (
                                <tr key={p.id}>
                                    <td>#{p.id}</td>
                                    <td><strong>Reserva #{p.reservationId}</strong></td>
                                    <td>RD$ {p.amount}</td>
                                    <td>{p.method}</td>
                                    <td>{new Date(p.paymentDate).toLocaleString()}</td>
                                    <td><span className="status-badge badge-success">{p.reservationStatus}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
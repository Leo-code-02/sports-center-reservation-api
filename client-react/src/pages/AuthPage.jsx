import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { LogIn, UserPlus, Trophy, Sun, Moon } from 'lucide-react';

export default function AuthPage() {
    const { login, register } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { showToast } = useToast();

    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        identificationNumber: '',
        password: '',
        role: 'Client',
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                await register(form);
                showToast('Cuenta creada e inicio de sesión exitoso.');
            } else {
                await login(form.email, form.password);
                showToast('Bienvenido de vuelta a Sports Center.');
            }
        } catch (err) {
            const msg = err.response?.data?.message || 'Error al conectar con el servidor.';
            setError(msg);
            showToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-split">
            <section className="auth-visual">
                <div className="auth-brand-top">
                    <div className="brand-logo">
                        <Trophy size={20} />
                    </div>
                    <div>
                        <span className="brand-title">SPORTS CENTER</span>
                        <span className="brand-sub">Reservation Platform</span>
                    </div>
                </div>

                <div className="auth-hero">
                    <span className="auth-eyebrow">Gestión Deportiva Inteligente</span>
                    <h1>Control total de tus instalaciones y reservas.</h1>
                    <p>
                        Administra canchas, bloques horarios, usuarios y pagos en tiempo real con
                        validación de disponibilidad y seguridad por roles.
                    </p>
                </div>

                <div />
            </section>

            <section className="auth-panel">
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="auth-theme-icon"
                    aria-label="Toggle theme"
                >
                    {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                </button>

                <div className="auth-form-box">
                    <div className="auth-tabs">
                        <button
                            type="button"
                            className={`auth-tab ${!isRegister ? 'active' : ''}`}
                            onClick={() => { setIsRegister(false); setError(''); }}
                        >
                            Iniciar Sesión
                        </button>
                        <button
                            type="button"
                            className={`auth-tab ${isRegister ? 'active' : ''}`}
                            onClick={() => { setIsRegister(true); setError(''); }}
                        >
                            Crear Cuenta
                        </button>
                    </div>

                    <h2>{isRegister ? 'Registro de miembro' : 'Acceso al sistema'}</h2>
                    <p className="auth-subtitle">
                        {isRegister
                            ? 'Completa tus datos para comenzar a reservar canchas.'
                            : 'Ingresa tus credenciales para gestionar tus reservas.'}
                    </p>

                    {error && <div className="error-box">{error}</div>}

                    <form onSubmit={handleSubmit} className="auth-form">
                        {isRegister && (
                            <>
                                <div className="field-group">
                                    <label>Nombre completo</label>
                                    <input
                                        name="fullName"
                                        placeholder="Ej. Carlos Ramírez"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Teléfono</label>
                                    <input
                                        name="phoneNumber"
                                        placeholder="8095550101"
                                        value={form.phoneNumber}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Cédula / Identificación</label>
                                    <input
                                        name="identificationNumber"
                                        placeholder="00100000001"
                                        value={form.identificationNumber}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </>
                        )}

                        <div className="field-group">
                            <label>Correo electrónico</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="usuario@sportscenter.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="field-group">
                            <label>Contraseña</label>
                            <input
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={form.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '0.5rem' }}>
                            {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
                            {loading ? 'Procesando...' : isRegister ? 'Registrarse' : 'Entrar al Panel'}
                        </button>
                    </form>
                </div>
            </section>
        </div>
    );
}
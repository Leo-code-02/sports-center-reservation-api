import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Trophy } from 'lucide-react';

export default function AuthPage() {
    const { login, register } = useAuth();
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
            } else {
                await login(form.email, form.password);
            }
        } catch (err) {
            const msg = err.response?.data?.message || 'Error al conectar con el servidor.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <Trophy size={32} color="#2563eb" />
                    <h1>Sports Center</h1>
                    <p>{isRegister ? 'Crea tu cuenta para reservar' : 'Inicia sesión en tu cuenta'}</p>
                </div>

                {error && <div className="error-box">{error}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    {isRegister && (
                        <>
                            <input
                                name="fullName"
                                placeholder="Nombre completo"
                                value={form.fullName}
                                onChange={handleChange}
                                required
                            />
                            <input
                                name="phoneNumber"
                                placeholder="Teléfono (ej. 8095550101)"
                                value={form.phoneNumber}
                                onChange={handleChange}
                                required
                            />
                            <input
                                name="identificationNumber"
                                placeholder="Cédula / Identificación"
                                value={form.identificationNumber}
                                onChange={handleChange}
                                required
                            />
                        </>
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Correo electrónico"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Contraseña"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading} className="btn-primary">
                        {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
                        {loading ? 'Procesando...' : isRegister ? 'Registrarse' : 'Iniciar Sesión'}
                    </button>
                </form>

                <button
                    type="button"
                    className="btn-link"
                    onClick={() => {
                        setIsRegister(!isRegister);
                        setError('');
                    }}
                >
                    {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
                </button>
            </div>
        </div>
    );
}
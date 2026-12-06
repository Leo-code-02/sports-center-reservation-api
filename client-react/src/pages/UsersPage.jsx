import { useEffect, useState } from 'react';
import api from '../api/axios';
import { UserPlus, Pencil, Trash2, Search, X } from 'lucide-react';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        identificationNumber: '',
        password: '',
        role: 'Client',
    });

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/Users');
            setUsers(data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al cargar los usuarios.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setForm({
            fullName: '',
            email: '',
            phoneNumber: '',
            identificationNumber: '',
            password: '',
            role: 'Client',
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingId) {
                await api.put(`/Users/${editingId}`, {
                    fullName: form.fullName,
                    email: form.email,
                    phoneNumber: form.phoneNumber,
                    identificationNumber: form.identificationNumber,
                });
            } else {
                await api.post('/Auth/register', {
                    fullName: form.fullName,
                    email: form.email,
                    phoneNumber: form.phoneNumber,
                    identificationNumber: form.identificationNumber,
                    password: form.password,
                    role: form.role,
                });
            }
            resetForm();
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al guardar el usuario.');
        }
    };

    const handleEdit = (u) => {
        setEditingId(u.id);
        setForm({
            fullName: u.fullName,
            email: u.email,
            phoneNumber: u.phoneNumber,
            identificationNumber: u.identificationNumber,
            password: '',
            role: 'Client',
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
        setError('');
        try {
            await api.delete(`/Users/${id}`);
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al eliminar el usuario.');
        }
    };

    const filteredUsers = users.filter((u) => {
        const q = search.toLowerCase();
        return (
            u.fullName?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q) ||
            u.identificationNumber?.toLowerCase().includes(q)
        );
    });

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>Gestión de Usuarios</h2>
                <p>Administra los clientes y administradores registrados en el sistema.</p>
            </div>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleSubmit} className="card">
                <h3>{editingId ? `Editando Usuario #${editingId}` : 'Registrar Nuevo Usuario'}</h3>
                <div className="form-grid">
                    <input
                        placeholder="Nombre completo"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        required
                    />
                    <input
                        type="email"
                        placeholder="Correo electrónico"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />
                    <input
                        placeholder="Teléfono"
                        value={form.phoneNumber}
                        onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                        required
                    />
                    <input
                        placeholder="Cédula / Identificación"
                        value={form.identificationNumber}
                        onChange={(e) => setForm({ ...form, identificationNumber: e.target.value })}
                        required
                    />
                    {!editingId && (
                        <>
                            <input
                                type="password"
                                placeholder="Contraseña (mín. 6 caracteres)"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                minLength={6}
                                required
                            />
                            <select
                                value={form.role}
                                onChange={(e) => setForm({ ...form, role: e.target.value })}
                            >
                                <option value="Client">Cliente</option>
                                <option value="Admin">Administrador</option>
                            </select>
                        </>
                    )}
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn-primary" style={{ maxWidth: '220px' }}>
                        <UserPlus size={18} /> {editingId ? 'Guardar Cambios' : 'Registrar Usuario'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={resetForm} className="btn-secondary">
                            <X size={16} /> Cancelar
                        </button>
                    )}
                </div>
            </form>

            <div className="toolbar">
                <div className="search-box">
                    <Search size={17} color="#64748b" />
                    <input
                        placeholder="Buscar por nombre, correo o cédula..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <p>Cargando usuarios...</p>
            ) : filteredUsers.length === 0 ? (
                <div className="card empty-state">No se encontraron usuarios.</div>
            ) : (
                <div className="card table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Teléfono</th>
                                <th>Identificación</th>
                                <th>Registro</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((u) => (
                                <tr key={u.id}>
                                    <td>#{u.id}</td>
                                    <td><strong>{u.fullName}</strong></td>
                                    <td>{u.email}</td>
                                    <td>{u.phoneNumber}</td>
                                    <td>{u.identificationNumber}</td>
                                    <td>{new Date(u.registrationDate).toLocaleDateString()}</td>
                                    <td>
                                        <div className="action-btns">
                                            <button onClick={() => handleEdit(u)} className="btn-icon-edit" title="Editar">
                                                <Pencil size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(u.id)} className="btn-icon-danger" title="Eliminar">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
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
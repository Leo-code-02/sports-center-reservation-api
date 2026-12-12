import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const saveSession = (authData) => {
        const userData = {
            userId: authData.userId,
            fullName: authData.fullName,
            email: authData.email,
            role: authData.role,
        };
        localStorage.setItem('token', authData.token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const login = async (email, password) => {
        const { data } = await api.post('/Auth/login', { email, password });
        saveSession(data.data);
        return data;
    };

    const register = async (formData) => {
        const { data } = await api.post('/Auth/register', formData);
        saveSession(data.data);
        return data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
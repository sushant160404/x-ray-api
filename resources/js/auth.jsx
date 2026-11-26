import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

    useEffect(() => {
        if (!localStorage.getItem('token')) return;
        api.get('/me')
            .then((r) => setUser(r.data.user))
            .catch(() => localStorage.removeItem('token'))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const expired = () => setUser(null);
        window.addEventListener('auth:expired', expired);
        return () => window.removeEventListener('auth:expired', expired);
    }, []);

    const store = ({ data }) => {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return data.user;
    };

    const login = async (email, password) => store(await api.post('/login', { email, password }));
    const register = async (payload) => store(await api.post('/register', payload));
    const logout = async () => {
        try { await api.post('/logout'); } catch { /* token may already be invalid */ }
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

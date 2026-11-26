import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { errorMessage, fieldErrors } from '../api';

export function AuthShell({ title, children }) {
    return (
        <div className="auth">
            <aside className="auth-film">
                <span className="brand brand-light">Radiolens</span>
                <h1>Your X-ray, explained in plain language.</h1>
                <p>Upload a scan, get an AI-assisted explanation in seconds, then have a doctor confirm it.</p>
            </aside>
            <section className="auth-form">
                <h2>{title}</h2>
                {children}
            </section>
        </div>
    );
}

export default function Login() {
    const { user, login } = useAuth();
    const nav = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});

    if (user) return <Navigate to="/" replace />;

    async function submit(e) {
        e.preventDefault();
        setBusy(true); setError(''); setErrors({});
        try {
            await login(form.email, form.password);
            nav('/', { replace: true });
        } catch (err) {
            setErrors(fieldErrors(err));
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthShell title="Sign in">
            <form onSubmit={submit} className="form" noValidate>
                <label>Email
                    <input type="email" autoComplete="email" value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </label>
                <label>Password
                    <input type="password" autoComplete="current-password" value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </label>
                {(errors.email || error) && <p className="error" role="alert">{errors.email?.[0] || error}</p>}
                <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
            </form>
            <p className="muted">New patient? <Link to="/register">Create an account</Link></p>
        </AuthShell>
    );
}

import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { errorMessage, fieldErrors } from '../api';
import { AuthShell } from './Login';

export default function Register() {
    const { user, register } = useAuth();
    const nav = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});

    if (user) return <Navigate to="/" replace />;

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setBusy(true); setError(''); setErrors({});
        try {
            await register(form);
            nav('/', { replace: true });
        } catch (err) {
            setErrors(fieldErrors(err));
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    const field = (k, label, type = 'text', auto) => (
        <label>{label}
            <input type={type} autoComplete={auto} value={form[k]} onChange={set(k)} required />
            {errors[k] && <span className="error">{errors[k][0]}</span>}
        </label>
    );

    return (
        <AuthShell title="Create your patient account">
            <form onSubmit={submit} className="form" noValidate>
                {field('name', 'Full name', 'text', 'name')}
                {field('email', 'Email', 'email', 'email')}
                {field('password', 'Password (8+ characters)', 'password', 'new-password')}
                {field('password_confirmation', 'Confirm password', 'password', 'new-password')}
                {error && !Object.keys(errors).length && <p className="error" role="alert">{error}</p>}
                <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
            </form>
            <p className="muted">Already registered? <Link to="/login">Sign in</Link></p>
        </AuthShell>
    );
}

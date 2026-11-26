import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Layout() {
    const { user, logout } = useAuth();
    return (
        <div className="shell">
            <header className="topbar">
                <Link to="/" className="brand">Radiolens</Link>
                {user && (
                    <div className="topbar-right">
                        <span className="who">
                            {user.name}
                            <small>{user.role === 'doctor' ? 'Doctor' : 'Patient'}</small>
                        </span>
                        <button className="btn btn-quiet" onClick={logout}>Sign out</button>
                    </div>
                )}
            </header>
            <main className="page"><Outlet /></main>
        </div>
    );
}

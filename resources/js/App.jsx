import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/patient/Dashboard';
import PatientScan from './pages/patient/ScanDetail';
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorReview from './pages/doctor/ReviewScan';

const homeFor = (user) => (user.role === 'doctor' ? '/doctor' : '/patient');

function Home() {
    const { user, loading } = useAuth();
    if (loading) return <p className="center-note">Loading…</p>;
    return <Navigate to={user ? homeFor(user) : '/login'} replace />;
}

function RequireRole({ role, children }) {
    const { user, loading } = useAuth();
    if (loading) return <p className="center-note">Loading…</p>;
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
    return children;
}

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route element={<Layout />}>
                <Route path="/patient" element={<RequireRole role="patient"><PatientDashboard /></RequireRole>} />
                <Route path="/patient/scans/:id" element={<RequireRole role="patient"><PatientScan /></RequireRole>} />
                <Route path="/doctor" element={<RequireRole role="doctor"><DoctorDashboard /></RequireRole>} />
                <Route path="/doctor/scans/:id" element={<RequireRole role="doctor"><DoctorReview /></RequireRole>} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage, fmtDate } from '../../api';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';

const STATUS_FILTERS = [['', 'All'], ['awaiting', 'Awaiting review'], ['reviewed', 'Reviewed'], ['failed', 'Failed']];
const URGENCY_FILTERS = [['', 'Any urgency'], ['urgent', 'Urgent'], ['soon', 'Soon'], ['routine', 'Routine']];

export default function DoctorDashboard() {
    const [stats, setStats] = useState(null);
    const [rows, setRows] = useState(null);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1 });
    const [filters, setFilters] = useState({ status: 'awaiting', urgency: '', search: '' });
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [error, setError] = useState('');

    useEffect(() => { api.get('/doctor/stats').then((r) => setStats(r.data)).catch(() => {}); }, []);

    useEffect(() => {
        let alive = true;
        setRows(null);
        api.get('/doctor/scans', { params: { ...filters, page } })
            .then((r) => { if (alive) { setRows(r.data.data); setMeta(r.data.meta); } })
            .catch((e) => alive && setError(errorMessage(e)));
        return () => { alive = false; };
    }, [filters, page]);

    // Debounce patient-name search.
    useEffect(() => {
        const t = setTimeout(() => { setPage(1); setFilters((f) => ({ ...f, search })); }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const setFilter = (k, v) => { setPage(1); setFilters((f) => ({ ...f, [k]: v })); };

    return (
        <>
            <h1 className="page-title">Review queue</h1>

            {stats && (
                <div className="stats">
                    <div><b>{stats.awaiting}</b><span>Awaiting review</span></div>
                    <div className={stats.urgent_awaiting ? 'stat-alert' : ''}><b>{stats.urgent_awaiting}</b><span>Urgent, unreviewed</span></div>
                    <div><b>{stats.reviewed}</b><span>Reviewed</span></div>
                    <div><b>{stats.total}</b><span>Total scans</span></div>
                </div>
            )}

            <div className="filters">
                <div className="seg" role="group" aria-label="Status">
                    {STATUS_FILTERS.map(([v, l]) => (
                        <button key={v} className={filters.status === v ? 'on' : ''} onClick={() => setFilter('status', v)}>{l}</button>
                    ))}
                </div>
                <select value={filters.urgency} onChange={(e) => setFilter('urgency', e.target.value)} aria-label="Urgency">
                    {URGENCY_FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <input type="search" placeholder="Search patient name" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {error && <p className="error">{error}</p>}
            {rows === null && !error && <p className="muted">Loading…</p>}
            {rows?.length === 0 && <p className="empty">No scans match these filters.</p>}

            {rows?.length > 0 && (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr><th>Patient</th><th>Body part</th><th>AI reading</th><th>Urgency</th><th>Status</th><th>Uploaded</th></tr>
                        </thead>
                        <tbody>
                            {rows.map((s) => (
                                <tr key={s.id}>
                                    <td><Link to={`/doctor/scans/${s.id}`}>{s.patient?.name}</Link></td>
                                    <td>{s.body_part}</td>
                                    <td className="clip">{s.analysis?.impression || s.analysis?.summary || '—'}</td>
                                    <td><UrgencyBadge value={s.analysis?.urgency} /></td>
                                    <td><StatusBadge value={s.status} /></td>
                                    <td className="nowrap">{fmtDate(s.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {meta.last_page > 1 && (
                <div className="pager">
                    <button className="btn btn-quiet" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                    <span className="muted">Page {meta.current_page} of {meta.last_page}</span>
                    <button className="btn btn-quiet" disabled={page >= meta.last_page} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            )}
        </>
    );
}

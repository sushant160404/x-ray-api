import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { downloadReport, errorMessage, fmtDate } from '../../api';
import AnalysisView from '../../components/AnalysisView';
import { StatusBadge } from '../../components/Badges';
import FilmViewer from '../../components/FilmViewer';
import ReviewCard from '../../components/ReviewCard';

export default function PatientScan() {
    const { id } = useParams();
    const [scan, setScan] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        api.get(`/scans/${id}`).then((r) => setScan(r.data.data)).catch((e) => setError(errorMessage(e)));
    }, [id]);

    async function retry() {
        setBusy(true); setError('');
        try {
            const { data } = await api.post(`/scans/${id}/reanalyze`, null, { timeout: 180000 });
            setScan(data.data);
        } catch (e) { setError(errorMessage(e)); }
        setBusy(false);
    }

    async function download() {
        setBusy(true); setError('');
        try { await downloadReport(id); } catch (e) { setError('The report could not be downloaded.'); }
        setBusy(false);
    }

    if (error && !scan) return <p className="error">{error}</p>;
    if (!scan) return <p className="muted">Loading…</p>;

    return (
        <>
            <Link to="/patient" className="back">← All scans</Link>
            <div className="detail">
                <div className="detail-film"><FilmViewer scanId={scan.id} /></div>
                <div className="detail-body">
                    <header className="detail-head">
                        <div>
                            <h1 className="page-title">{scan.body_part} X-ray</h1>
                            <p className="muted small">{fmtDate(scan.created_at)}</p>
                        </div>
                        <StatusBadge value={scan.status} />
                    </header>
                    {scan.symptoms && <p className="quote">You told us: {scan.symptoms}</p>}
                    {error && <p className="error" role="alert">{error}</p>}

                    {scan.status === 'failed' && (
                        <div className="notice notice-warn">
                            <p>{scan.error}</p>
                            <button className="btn btn-primary" onClick={retry} disabled={busy}>
                                {busy ? 'Retrying…' : 'Try analysis again'}
                            </button>
                        </div>
                    )}

                    <AnalysisView analysis={scan.analysis} />
                    <ReviewCard review={scan.review} />

                    {scan.analysis && (
                        <button className="btn btn-primary" onClick={download} disabled={busy}>Download PDF report</button>
                    )}
                </div>
            </div>
        </>
    );
}

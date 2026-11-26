import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { downloadReport, errorMessage, fieldErrors, fmtDate } from '../../api';
import AnalysisView from '../../components/AnalysisView';
import { StatusBadge } from '../../components/Badges';
import FilmViewer from '../../components/FilmViewer';

const AGREEMENT = [['agree', 'Agree'], ['partial', 'Partly agree'], ['disagree', 'Disagree']];

export default function DoctorReview() {
    const { id } = useParams();
    const [scan, setScan] = useState(null);
    const [form, setForm] = useState({ ai_agreement: 'agree', diagnosis: '', notes: '', urgency: 'routine' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});
    const [saved, setSaved] = useState(false);

    const hydrate = (s) => {
        setScan(s);
        setForm({
            ai_agreement: s.review?.ai_agreement || 'agree',
            diagnosis: s.review?.diagnosis || '',
            notes: s.review?.notes || '',
            urgency: s.review?.urgency || s.analysis?.urgency || 'routine',
        });
    };

    useEffect(() => {
        api.get(`/doctor/scans/${id}`).then((r) => hydrate(r.data.data)).catch((e) => setError(errorMessage(e)));
    }, [id]);

    async function submit(e) {
        e.preventDefault();
        setBusy(true); setError(''); setErrors({}); setSaved(false);
        try {
            const { data } = await api.post(`/doctor/scans/${id}/review`, form);
            hydrate(data.data);
            setSaved(true);
        } catch (err) {
            setErrors(fieldErrors(err));
            setError(errorMessage(err));
        }
        setBusy(false);
    }

    if (error && !scan) return <p className="error">{error}</p>;
    if (!scan) return <p className="muted">Loading…</p>;

    return (
        <>
            <Link to="/doctor" className="back">← Review queue</Link>
            <div className="detail">
                <div className="detail-film">
                    <FilmViewer scanId={scan.id} />
                    <dl className="facts facts-stack">
                        <div><dt>Patient</dt><dd>{scan.patient?.name}</dd></div>
                        {scan.patient_age !== null && <div><dt>Age</dt><dd>{scan.patient_age}</dd></div>}
                        <div><dt>Body part</dt><dd>{scan.body_part}</dd></div>
                        <div><dt>Uploaded</dt><dd>{fmtDate(scan.created_at)}</dd></div>
                    </dl>
                    {scan.symptoms && <p className="quote">Patient reports: {scan.symptoms}</p>}
                </div>

                <div className="detail-body">
                    <header className="detail-head">
                        <h1 className="page-title">AI findings and your review</h1>
                        <StatusBadge value={scan.status} />
                    </header>

                    {scan.status === 'failed' && <div className="notice notice-warn">{scan.error} The patient can retry the analysis; you can still review the image and record findings below.</div>}
                    <AnalysisView analysis={scan.analysis} />

                    <form onSubmit={submit} className="form review-form">
                        <h2>Your review</h2>
                        <fieldset>
                            <legend>Do you agree with the AI reading?</legend>
                            <div className="seg">
                                {AGREEMENT.map(([v, l]) => (
                                    <button type="button" key={v} className={form.ai_agreement === v ? 'on' : ''}
                                        onClick={() => setForm({ ...form, ai_agreement: v })}>{l}</button>
                                ))}
                            </div>
                        </fieldset>
                        <label>Diagnosis (optional)
                            <input value={form.diagnosis} maxLength="2000" onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
                        </label>
                        <label>Notes for the patient
                            <textarea rows="5" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} required />
                            {errors.notes && <span className="error">{errors.notes[0]}</span>}
                        </label>
                        <label>Urgency
                            <select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })}>
                                <option value="routine">Routine</option>
                                <option value="soon">See a doctor soon</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </label>
                        {error && <p className="error" role="alert">{error}</p>}
                        {saved && <p className="ok" role="status">Review saved. The patient can now see it.</p>}
                        <div className="row">
                            <button className="btn btn-primary" disabled={busy}>
                                {busy ? 'Saving…' : scan.review ? 'Update review' : 'Save review'}
                            </button>
                            {scan.analysis && (
                                <button type="button" className="btn btn-quiet" onClick={() => downloadReport(scan.id)}>Download PDF</button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

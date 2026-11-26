import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage, fieldErrors, fmtDate } from '../../api';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';

// Keep in sync with validation expectations; the server only checks it is a short string.
const BODY_PARTS = ['Chest', 'Hand / wrist', 'Arm / elbow', 'Shoulder', 'Leg / knee', 'Foot / ankle',
    'Hip / pelvis', 'Spine', 'Skull / face', 'Abdomen', 'Other'];

export default function PatientDashboard() {
    const nav = useNavigate();
    const inputRef = useRef(null);
    const [scans, setScans] = useState(null);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [form, setForm] = useState({ body_part: 'Chest', symptoms: '', patient_age: '', consent: false });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        api.get('/scans').then((r) => setScans(r.data.data)).catch((e) => setError(errorMessage(e)));
    }, []);

    useEffect(() => {
        if (!file) { setPreview(null); return; }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const pick = (f) => {
        if (!f) return;
        if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setError('Please choose a JPG, PNG or WebP image.'); return; }
        if (f.size > 10 * 1024 * 1024) { setError('The image must be 10 MB or smaller.'); return; }
        setError(''); setErrors({}); setFile(f);
    };

    async function submit(e) {
        e.preventDefault();
        if (!file) { setError('Choose an X-ray image first.'); return; }
        setBusy(true); setError(''); setErrors({});
        const fd = new FormData();
        fd.append('image', file);
        fd.append('body_part', form.body_part);
        if (form.symptoms) fd.append('symptoms', form.symptoms);
        if (form.patient_age) fd.append('patient_age', form.patient_age);
        fd.append('consent', form.consent ? '1' : '');
        try {
            const { data } = await api.post('/scans', fd, { timeout: 180000 });
            nav(`/patient/scans/${data.data.id}`);
        } catch (err) {
            setErrors(fieldErrors(err));
            setError(errorMessage(err));
            setBusy(false);
        }
    }

    return (
        <div className="grid-2">
            <section>
                <h1 className="page-title">Upload an X-ray</h1>
                <form onSubmit={submit} className="form" noValidate>
                    <div
                        className={`drop ${dragging ? 'drop-on' : ''} ${preview ? 'drop-has' : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]); }}
                        onClick={() => inputRef.current?.click()}
                        role="button" tabIndex={0}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
                    >
                        {preview
                            ? <img src={preview} alt="Selected X-ray preview" />
                            : <p><strong>Drop an X-ray here</strong><br /><span className="muted">or click to browse · JPG, PNG, WebP · up to 10 MB</span></p>}
                        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden
                            onChange={(e) => pick(e.target.files[0])} />
                    </div>
                    {errors.image && <p className="error">{errors.image[0]}</p>}

                    <div className="row">
                        <label>Body part
                            <select value={form.body_part} onChange={(e) => setForm({ ...form, body_part: e.target.value })}>
                                {BODY_PARTS.map((b) => <option key={b}>{b}</option>)}
                            </select>
                        </label>
                        <label>Age (optional)
                            <input type="number" min="0" max="120" value={form.patient_age}
                                onChange={(e) => setForm({ ...form, patient_age: e.target.value })} />
                        </label>
                    </div>

                    <label>What are you experiencing? (optional)
                        <textarea rows="3" maxLength="1500" value={form.symptoms}
                            placeholder="For example: pain in the right wrist after a fall, two days ago"
                            onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
                    </label>

                    <label className="check">
                        <input type="checkbox" checked={form.consent}
                            onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                        <span>
                            I understand this is not a diagnosis, and that my image and notes are sent to an AI
                            provider (Groq) for analysis and shared with reviewing doctors.
                        </span>
                    </label>
                    {errors.consent && <p className="error">Please confirm to continue.</p>}

                    {error && <p className="error" role="alert">{error}</p>}
                    <button className="btn btn-primary" disabled={busy || !form.consent}>
                        {busy ? 'Analyzing your X-ray… this can take up to a minute' : 'Analyze X-ray'}
                    </button>
                </form>
            </section>

            <section>
                <h2 className="page-title">Your scans</h2>
                {scans === null && <p className="muted">Loading…</p>}
                {scans?.length === 0 && <p className="empty">No scans yet. Your analyzed X-rays will appear here.</p>}
                <ul className="list">
                    {scans?.map((s) => (
                        <li key={s.id}>
                            <Link to={`/patient/scans/${s.id}`} className="row-link">
                                <div className="row-top">
                                    <strong>{s.body_part}</strong>
                                    <span className="muted small">{fmtDate(s.created_at)}</span>
                                </div>
                                {s.analysis && <p className="snippet">{s.analysis.summary}</p>}
                                <div className="badges">
                                    <StatusBadge value={s.status} />
                                    <UrgencyBadge value={s.analysis?.urgency} />
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}

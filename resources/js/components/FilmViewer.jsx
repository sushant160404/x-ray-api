import { useEffect, useState } from 'react';
import api from '../api';

/** Authenticated image viewer with the adjustments radiographs usually need. */
export default function FilmViewer({ scanId }) {
    const [src, setSrc] = useState(null);
    const [failed, setFailed] = useState(false);
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [invert, setInvert] = useState(false);
    const [zoom, setZoom] = useState(1);

    useEffect(() => {
        let alive = true;
        let url;
        setSrc(null);
        setFailed(false);
        api.get(`/scans/${scanId}/image`, { responseType: 'blob' })
            .then((r) => {
                if (!alive) return;
                url = URL.createObjectURL(r.data);
                setSrc(url);
            })
            .catch(() => alive && setFailed(true));
        return () => {
            alive = false;
            if (url) URL.revokeObjectURL(url);
        };
    }, [scanId]);

    const reset = () => { setBrightness(100); setContrast(100); setInvert(false); setZoom(1); };

    return (
        <figure className="film">
            <div className="film-stage">
                {failed && <p className="film-note">The image could not be loaded.</p>}
                {!failed && !src && <p className="film-note">Loading image…</p>}
                {src && (
                    <img
                        src={src}
                        alt="Uploaded X-ray"
                        style={{
                            filter: `brightness(${brightness}%) contrast(${contrast}%)${invert ? ' invert(1)' : ''}`,
                            transform: `scale(${zoom})`,
                        }}
                    />
                )}
            </div>
            <div className="film-controls">
                <label>Brightness
                    <input type="range" min="50" max="170" value={brightness} onChange={(e) => setBrightness(+e.target.value)} />
                </label>
                <label>Contrast
                    <input type="range" min="50" max="200" value={contrast} onChange={(e) => setContrast(+e.target.value)} />
                </label>
                <label>Zoom
                    <input type="range" min="1" max="3" step="0.1" value={zoom} onChange={(e) => setZoom(+e.target.value)} />
                </label>
                <div className="film-buttons">
                    <button type="button" className="btn btn-film" onClick={() => setInvert((v) => !v)} aria-pressed={invert}>
                        Invert
                    </button>
                    <button type="button" className="btn btn-film" onClick={reset}>Reset</button>
                </div>
            </div>
        </figure>
    );
}

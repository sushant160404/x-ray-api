import { SeverityTag, UrgencyBadge } from './Badges';
import Disclaimer from './Disclaimer';

const QUALITY = { good: 'Good', limited: 'Limited', poor: 'Poor' };

export default function AnalysisView({ analysis }) {
    if (!analysis) return null;

    return (
        <div className="analysis">
            {!analysis.is_xray && (
                <div className="notice notice-warn">
                    This doesn't look like a medical X-ray, so no findings were produced. Try uploading the original
                    X-ray image.
                </div>
            )}

            <section>
                <div className="section-head">
                    <h2>In plain language</h2>
                    <UrgencyBadge value={analysis.urgency} />
                </div>
                <p className="lede">{analysis.summary}</p>
            </section>

            {analysis.findings.length > 0 && (
                <section>
                    <h3>Findings</h3>
                    <ul className="findings">
                        {analysis.findings.map((f, i) => (
                            <li key={i}>
                                <div className="finding-head">
                                    <strong>{f.title}</strong>
                                    <SeverityTag value={f.severity} />
                                </div>
                                {f.location && <div className="muted small">{f.location}</div>}
                                <p>{f.detail}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {analysis.impression && (
                <section>
                    <h3>Clinical impression</h3>
                    <p>{analysis.impression}</p>
                </section>
            )}

            <section>
                <h3>Suggested next steps</h3>
                <ul className="steps">
                    {analysis.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
            </section>

            <dl className="facts">
                <div><dt>Image quality</dt><dd>{QUALITY[analysis.image_quality]}</dd></div>
                {analysis.confidence !== null && (
                    <div><dt>Model confidence</dt><dd>{Math.round(analysis.confidence * 100)}%</dd></div>
                )}
                <div><dt>Model</dt><dd>{analysis.model}</dd></div>
            </dl>
            {analysis.limitations && <p className="muted small">Limitations: {analysis.limitations}</p>}
            <Disclaimer />
        </div>
    );
}

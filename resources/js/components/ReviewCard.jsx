import { fmtDate } from '../api';
import { UrgencyBadge } from './Badges';

const AGREE = { agree: 'Agrees with the AI reading', partial: 'Partly agrees with the AI reading', disagree: 'Disagrees with the AI reading' };

/** Read-only doctor review, shown to the patient. */
export default function ReviewCard({ review }) {
    if (!review) return null;
    return (
        <section className="review-card">
            <div className="section-head">
                <h2>Doctor's review</h2>
                <UrgencyBadge value={review.urgency} />
            </div>
            <p className="muted small">
                {review.doctor} · {fmtDate(review.updated_at)} · {AGREE[review.ai_agreement]}
            </p>
            {review.diagnosis && <p><strong>Diagnosis:</strong> {review.diagnosis}</p>}
            <p className="pre">{review.notes}</p>
        </section>
    );
}

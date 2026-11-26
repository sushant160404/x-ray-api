const URGENCY = { routine: 'Routine', soon: 'See a doctor soon', urgent: 'Urgent' };
const STATUS = {
    pending: 'Analyzing',
    analyzed: 'Awaiting doctor review',
    reviewed: 'Reviewed by doctor',
    failed: 'Analysis failed',
};
const SEVERITY = { normal: 'Normal', minor: 'Minor', notable: 'Notable', concerning: 'Concerning' };

export const UrgencyBadge = ({ value }) =>
    value ? <span className={`badge u-${value}`}>{URGENCY[value]}</span> : null;

export const StatusBadge = ({ value }) => <span className={`badge s-${value}`}>{STATUS[value] || value}</span>;

export const SeverityTag = ({ value }) => <span className={`sev sev-${value}`}>{SEVERITY[value] || value}</span>;

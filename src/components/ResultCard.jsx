export function ResultCard({
  label,
  value,
  subtext,
  icon: Icon,
  variant = 'default',
  testId,
}) {
  return (
    <div
      className={`result-card ${variant === 'primary' ? 'result-card-primary' : ''}`}
      data-testid={testId}
    >
      <div className="result-card-top">
        <span className="result-label">{label}</span>
        {Icon ? (
          <span className="result-icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        ) : null}
      </div>
      <p className="result-value">{value}</p>
      {subtext ? <p className="result-subtext">{subtext}</p> : null}
    </div>
  );
}

export default ResultCard;

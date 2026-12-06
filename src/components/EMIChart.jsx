import { formatINR } from '../utils/emiCalculator';

export function EMIChart({
  principalAmount,
  totalInterest,
  principalPercentage,
  interestPercentage,
}) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clampedPrincipalPct = Math.min(100, Math.max(0, principalPercentage));
  const principalStroke = (clampedPrincipalPct / 100) * circumference;
  const interestStroke = circumference - principalStroke;

  return (
    <div className="chart-card" aria-label="Principal vs Interest Breakdown">
      <div className="chart-header">
        <h3 className="chart-title">Payment Breakdown</h3>
        <span className="chart-subtitle">Principal vs. Total Interest</span>
      </div>

      <div className="chart-body">
        <div className="donut-wrapper">
          <svg
            viewBox="0 0 144 144"
            className="donut-svg"
            role="img"
            aria-label={`Principal ${principalPercentage}% and Interest ${interestPercentage}%`}
          >
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="16"
            />
            {interestPercentage > 0 ? (
              <circle
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke="#2563EB"
                strokeWidth="16"
                strokeDasharray={`${interestStroke} ${circumference}`}
                strokeDashoffset={-principalStroke}
                transform="rotate(-90 72 72)"
              />
            ) : null}
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#0F294A"
              strokeWidth="16"
              strokeDasharray={`${principalStroke} ${circumference}`}
              transform="rotate(-90 72 72)"
            />
          </svg>
          <div className="donut-center">
            <span className="donut-center-value">{principalPercentage}%</span>
            <span className="donut-center-label">Principal</span>
          </div>
        </div>

        <div className="chart-details">
          <div
            className="progress-bar"
            role="progressbar"
            aria-valuenow={principalPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Principal share of total payment"
          >
            <div
              className="progress-segment progress-principal"
              style={{ width: `${principalPercentage}%` }}
            />
            <div
              className="progress-segment progress-interest"
              style={{ width: `${interestPercentage}%` }}
            />
          </div>

          <ul className="chart-legend">
            <li className="legend-item">
              <div className="legend-left">
                <span className="legend-dot dot-principal" aria-hidden="true" />
                <span className="legend-name">Principal Amount</span>
              </div>
              <div className="legend-right">
                <span className="legend-amount">{formatINR(principalAmount)}</span>
                <span className="legend-pct">{principalPercentage}%</span>
              </div>
            </li>
            <li className="legend-item">
              <div className="legend-left">
                <span className="legend-dot dot-interest" aria-hidden="true" />
                <span className="legend-name">Total Interest</span>
              </div>
              <div className="legend-right">
                <span className="legend-amount">{formatINR(totalInterest)}</span>
                <span className="legend-pct">{interestPercentage}%</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default EMIChart;

import { Calculator, RotateCcw, AlertCircle } from 'lucide-react';

export function LoanForm({ values, errors, onChange, onSubmit, onReset }) {
  return (
    <section className="card form-card" aria-labelledby="calculator-form-heading">
      <div className="card-header">
        <h2 id="calculator-form-heading" className="section-title">
          Loan Details
        </h2>
        <p className="section-caption">
          Enter your principal amount, annual interest rate, and tenure in months.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="loan-form">
        {/* Loan Amount */}
        <div className={`form-group ${errors.loanAmount ? 'has-error' : ''}`}>
          <label htmlFor="loanAmount" className="form-label">
            Loan Amount (₹)
          </label>
          <div className="input-wrapper">
            <span className="input-affix input-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loanAmount"
              name="loanAmount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="e.g., 500000"
              value={values.loanAmount}
              onChange={(e) => onChange('loanAmount', e.target.value)}
              aria-invalid={Boolean(errors.loanAmount)}
              aria-describedby={
                errors.loanAmount ? 'loanAmount-error' : 'loanAmount-hint'
              }
              className="form-input has-prefix"
            />
          </div>
          {errors.loanAmount ? (
            <p id="loanAmount-error" role="alert" className="error-message">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.loanAmount}</span>
            </p>
          ) : (
            <p id="loanAmount-hint" className="input-hint">
              Enter positive amount up to ₹10,00,00,000
            </p>
          )}
        </div>

        {/* Annual Interest Rate */}
        <div className={`form-group ${errors.interestRate ? 'has-error' : ''}`}>
          <label htmlFor="interestRate" className="form-label">
            Annual Interest Rate (%)
          </label>
          <div className="input-wrapper">
            <input
              id="interestRate"
              name="interestRate"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="e.g., 8.5"
              value={values.interestRate}
              onChange={(e) => onChange('interestRate', e.target.value)}
              aria-invalid={Boolean(errors.interestRate)}
              aria-describedby={
                errors.interestRate ? 'interestRate-error' : 'interestRate-hint'
              }
              className="form-input has-suffix"
            />
            <span className="input-affix input-suffix" aria-hidden="true">
              %
            </span>
          </div>
          {errors.interestRate ? (
            <p id="interestRate-error" role="alert" className="error-message">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.interestRate}</span>
            </p>
          ) : (
            <p id="interestRate-hint" className="input-hint">
              Supports decimals &amp; 0% interest (0% – 100% p.a.)
            </p>
          )}
        </div>

        {/* Loan Tenure */}
        <div className={`form-group ${errors.tenureMonths ? 'has-error' : ''}`}>
          <label htmlFor="tenureMonths" className="form-label">
            Loan Tenure (Months)
          </label>
          <div className="input-wrapper">
            <input
              id="tenureMonths"
              name="tenureMonths"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g., 24"
              value={values.tenureMonths}
              onChange={(e) => onChange('tenureMonths', e.target.value)}
              aria-invalid={Boolean(errors.tenureMonths)}
              aria-describedby={
                errors.tenureMonths ? 'tenureMonths-error' : 'tenureMonths-hint'
              }
              className="form-input has-suffix has-wide-suffix"
            />
            <span className="input-affix input-suffix" aria-hidden="true">
              Months
            </span>
          </div>
          {errors.tenureMonths ? (
            <p id="tenureMonths-error" role="alert" className="error-message">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.tenureMonths}</span>
            </p>
          ) : (
            <p id="tenureMonths-hint" className="input-hint">
              Whole months only (1 – 600 months)
            </p>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            <Calculator size={18} aria-hidden="true" />
            <span>Calculate EMI</span>
          </button>
          <button type="button" onClick={onReset} className="btn btn-secondary">
            <RotateCcw size={18} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default LoanForm;

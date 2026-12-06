import { useState } from 'react';
import {
  IndianRupee,
  Wallet,
  TrendingUp,
  BadgeIndianRupee,
  BarChart3,
} from 'lucide-react';
import Header from './components/Header';
import LoanForm from './components/LoanForm';
import ResultCard from './components/ResultCard';
import EMIChart from './components/EMIChart';
import {
  calculateEMI,
  validateLoanInputs,
  formatINR,
} from './utils/emiCalculator';
import './App.css';

const INITIAL_VALUES = {
  loanAmount: '',
  interestRate: '',
  tenureMonths: '',
};

export function App() {
  const [formValues, setFormValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [hasCalculated, setHasCalculated] = useState(false);

  const handleFieldChange = (field, value) => {
    const updatedValues = {
      ...formValues,
      [field]: value,
    };
    setFormValues(updatedValues);

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }

    if (hasCalculated) {
      const validation = validateLoanInputs(updatedValues);
      if (validation.isValid) {
        setResult(
          calculateEMI(
            updatedValues.loanAmount,
            updatedValues.interestRate,
            updatedValues.tenureMonths
          )
        );
        setErrors({});
      } else {
        setResult(null);
      }
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateLoanInputs(formValues);

    if (!validation.isValid) {
      setErrors(validation.errors);
      setResult(null);
      return;
    }

    const calculated = calculateEMI(
      formValues.loanAmount,
      formValues.interestRate,
      formValues.tenureMonths
    );
    setErrors({});
    setResult(calculated);
    setHasCalculated(true);
  };

  const handleReset = () => {
    setFormValues(INITIAL_VALUES);
    setErrors({});
    setResult(null);
    setHasCalculated(false);
  };

  return (
    <div className="app-shell">
      <div className="container">
        <Header />

        <main className="calculator-layout">
          <LoanForm
            values={formValues}
            errors={errors}
            onChange={handleFieldChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />

          <section
            className="card results-panel"
            aria-labelledby="results-heading"
            aria-live="polite"
          >
            <div className="card-header">
              <h2 id="results-heading" className="section-title">
                Repayment Summary
              </h2>
              <p className="section-caption">
                {result
                  ? `Calculated for ${formValues.tenureMonths.trim()} months at ${formValues.interestRate.trim()}% p.a.`
                  : 'Your monthly EMI and total repayment breakdown will appear here.'}
              </p>
            </div>

            {result ? (
              <div className="results-content" data-testid="results-section">
                <div className="results-grid">
                  <ResultCard
                    label="Monthly EMI"
                    value={formatINR(result.monthlyEmi)}
                    subtext="Payable every month"
                    icon={IndianRupee}
                    variant="primary"
                    testId="result-monthly-emi"
                  />
                  <ResultCard
                    label="Principal Amount"
                    value={formatINR(result.principalAmount)}
                    subtext="Loan amount borrowed"
                    icon={Wallet}
                    testId="result-principal"
                  />
                  <ResultCard
                    label="Total Interest"
                    value={formatINR(result.totalInterest)}
                    subtext="Total interest payable"
                    icon={TrendingUp}
                    testId="result-total-interest"
                  />
                  <ResultCard
                    label="Total Payment"
                    value={formatINR(result.totalPayment)}
                    subtext="Principal + Interest"
                    icon={BadgeIndianRupee}
                    testId="result-total-payment"
                  />
                </div>

                <EMIChart
                  principalAmount={result.principalAmount}
                  totalInterest={result.totalInterest}
                  principalPercentage={result.principalPercentage}
                  interestPercentage={result.interestPercentage}
                />
              </div>
            ) : (
              <div className="empty-results" data-testid="empty-results">
                <div className="empty-icon-wrap" aria-hidden="true">
                  <BarChart3 size={28} />
                </div>
                <p className="empty-title">No calculation yet</p>
                <p className="empty-description">
                  Enter valid loan details on the left and select{' '}
                  <strong>Calculate EMI</strong> to view your monthly installment,
                  total interest, and payment chart.
                </p>
              </div>
            )}
          </section>
        </main>

        <footer className="app-footer">
          <p>
            Credit Samadhaan &bull; Loan EMI Calculator &bull; Standard reducing
            balance formula
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;

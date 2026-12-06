import { describe, it, expect } from 'vitest';
import {
  calculateEMI,
  validateLoanInputs,
  formatINR,
  roundToTwoDecimals,
  LOAN_LIMITS,
} from '../utils/emiCalculator';

describe('emiCalculator - Calculation Tests', () => {
  it('calculates EMI accurately with a normal interest rate', () => {
    // P = 100000, Annual Rate = 10%, N = 12 months
    // R = 10 / 12 / 100 = 0.0083333...
    // EMI = 8791.59, Total Payment = 105499.06, Total Interest = 5499.06
    const result = calculateEMI(100000, 10, 12);

    expect(result.monthlyEmi).toBe(8791.59);
    expect(result.principalAmount).toBe(100000);
    expect(result.totalPayment).toBe(105499.06);
    expect(result.totalInterest).toBe(5499.06);
  });

  it('calculates EMI accurately with 0% interest rate', () => {
    const result = calculateEMI(120000, 0, 12);

    expect(result.monthlyEmi).toBe(10000);
    expect(result.principalAmount).toBe(120000);
    expect(result.totalPayment).toBe(120000);
    expect(result.totalInterest).toBe(0);
    expect(result.principalPercentage).toBe(100);
    expect(result.interestPercentage).toBe(0);
  });

  it('handles 0% interest rate with non-divisible tenure without negative interest', () => {
    const result = calculateEMI(100000, 0, 3);

    expect(result.monthlyEmi).toBe(33333.33);
    expect(result.totalPayment).toBe(100000);
    expect(result.totalInterest).toBe(0);
  });

  it('calculates EMI accurately with a decimal interest rate (e.g., 8.5% and 9.75%)', () => {
    const result = calculateEMI(500000, 8.5, 60);

    expect(result.monthlyEmi).toBe(10258.27);
    expect(result.principalAmount).toBe(500000);
    expect(result.totalPayment).toBe(615495.94);
    expect(result.totalInterest).toBe(115495.94);

    const result2 = calculateEMI(250000, 9.75, 24);
    expect(result2.monthlyEmi).toBe(11507.41);
    expect(result2.totalPayment).toBe(276177.75);
    expect(result2.totalInterest).toBe(26177.75);
  });

  it('calculates EMI accurately for a short tenure (1 month)', () => {
    // 1 month at 12% p.a. (1% monthly): EMI = 10000 * 1.01 = 10100
    const result = calculateEMI(10000, 12, 1);

    expect(result.monthlyEmi).toBe(10100);
    expect(result.totalPayment).toBe(10100);
    expect(result.totalInterest).toBe(100);
  });

  it('calculates EMI accurately for a long tenure (360 months / 30 years)', () => {
    const result = calculateEMI(5000000, 8.5, 360);

    expect(result.monthlyEmi).toBe(38445.67);
    expect(result.principalAmount).toBe(5000000);
    expect(result.totalPayment).toBe(13840442.7);
    expect(result.totalInterest).toBe(8840442.7);
  });

  it('verifies total payment equals principal plus interest across scenarios', () => {
    const scenarios = [
      [100000, 10, 12],
      [750000, 9.25, 48],
      [2500000, 7.8, 240],
      [150000, 0, 18],
      [50000, 0.01, 24],
    ];

    scenarios.forEach(([amount, rate, tenure]) => {
      const result = calculateEMI(amount, rate, tenure);
      const sum = roundToTwoDecimals(result.principalAmount + result.totalInterest);
      expect(result.totalPayment).toBe(sum);
      expect(Number.isFinite(result.monthlyEmi)).toBe(true);
      expect(Number.isNaN(result.monthlyEmi)).toBe(false);
    });
  });

  it('handles very small interest rates without producing NaN or Infinity', () => {
    const result = calculateEMI(100000, 0.0001, 12);

    expect(Number.isFinite(result.monthlyEmi)).toBe(true);
    expect(result.monthlyEmi).toBeGreaterThan(0);
    expect(result.totalPayment).toBeGreaterThanOrEqual(result.principalAmount);
    expect(result.totalInterest).toBeGreaterThanOrEqual(0);
  });

  it('formats numbers in Indian Rupee format', () => {
    expect(formatINR(100000)).toBe('₹1,00,000.00');
    expect(formatINR(8791.59)).toBe('₹8,791.59');
  });
});

describe('emiCalculator - Validation Tests', () => {
  it('validates empty inputs for all three fields', () => {
    const validation = validateLoanInputs({
      loanAmount: '',
      interestRate: '',
      tenureMonths: '',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.loanAmount).toMatch(/required/i);
    expect(validation.errors.interestRate).toMatch(/required/i);
    expect(validation.errors.tenureMonths).toMatch(/required/i);
  });

  it('rejects negative loan amount', () => {
    const validation = validateLoanInputs({
      loanAmount: '-50000',
      interestRate: '8.5',
      tenureMonths: '12',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.loanAmount).toMatch(/negative/i);
  });

  it('rejects negative interest rate', () => {
    const validation = validateLoanInputs({
      loanAmount: '100000',
      interestRate: '-2.5',
      tenureMonths: '12',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.interestRate).toMatch(/negative/i);
  });

  it('rejects negative tenure', () => {
    const validation = validateLoanInputs({
      loanAmount: '100000',
      interestRate: '10',
      tenureMonths: '-6',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.tenureMonths).toMatch(/negative/i);
  });

  it('rejects zero loan amount', () => {
    const validation = validateLoanInputs({
      loanAmount: '0',
      interestRate: '10',
      tenureMonths: '12',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.loanAmount).toMatch(/greater than 0/i);
  });

  it('rejects zero tenure', () => {
    const validation = validateLoanInputs({
      loanAmount: '100000',
      interestRate: '10',
      tenureMonths: '0',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.tenureMonths).toMatch(/at least 1 month/i);
  });

  it('rejects decimal tenure', () => {
    const validation = validateLoanInputs({
      loanAmount: '100000',
      interestRate: '10',
      tenureMonths: '12.5',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.tenureMonths).toMatch(/whole number/i);
  });

  it('rejects alphabetic and malformed inputs', () => {
    const validation = validateLoanInputs({
      loanAmount: 'abc',
      interestRate: '10%',
      tenureMonths: '12months',
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.loanAmount).toMatch(/valid numeric/i);
    expect(validation.errors.interestRate).toMatch(/valid numeric/i);
    expect(validation.errors.tenureMonths).toMatch(/valid numeric/i);
  });

  it('rejects extremely large inputs exceeding maximum limits', () => {
    const validation = validateLoanInputs({
      loanAmount: String(LOAN_LIMITS.MAX_LOAN_AMOUNT + 1),
      interestRate: String(LOAN_LIMITS.MAX_INTEREST_RATE + 1),
      tenureMonths: String(LOAN_LIMITS.MAX_TENURE_MONTHS + 1),
    });

    expect(validation.isValid).toBe(false);
    expect(validation.errors.loanAmount).toMatch(/cannot exceed/i);
    expect(validation.errors.interestRate).toMatch(/cannot exceed/i);
    expect(validation.errors.tenureMonths).toMatch(/cannot exceed/i);
  });

  it('prevents NaN or Infinity when calculateEMI receives invalid values', () => {
    expect(() => calculateEMI(NaN, 10, 12)).toThrow();
    expect(() => calculateEMI(Infinity, 10, 12)).toThrow();
    expect(() => calculateEMI(100000, -5, 12)).toThrow();
    expect(() => calculateEMI(100000, 10, 0)).toThrow();
  });
});

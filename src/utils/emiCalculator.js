export const LOAN_LIMITS = {
  MIN_LOAN_AMOUNT: 1,
  MAX_LOAN_AMOUNT: 100000000, // ₹10 Crore (₹10,00,00,000)
  MIN_INTEREST_RATE: 0,
  MAX_INTEREST_RATE: 100, // 100% per annum
  MIN_TENURE_MONTHS: 1,
  MAX_TENURE_MONTHS: 600, // 50 years (600 months)
};

const NUMERIC_PATTERN = /^[+-]?(\d+(\.\d+)?|\.\d+)$/;

/**
 * Rounds a finite number to 2 decimal places while minimizing IEEE-754
 * floating-point drift (e.g. 1.005 -> 1.01).
 */
export function roundToTwoDecimals(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  const rounded = Math.round((abs + 1e-12) * 100) / 100;
  return rounded === 0 ? 0 : sign * rounded;
}

/**
 * Formats a number in Indian Rupee (INR) currency format.
 */
export function formatINR(value) {
  const safeValue = Number.isFinite(value) ? roundToTwoDecimals(value) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeValue);
}

/**
 * Parses a numeric value strictly from either a number or string input.
 * Rejects partial numbers (e.g., "12abc"), "Infinity", "NaN", and blank values.
 */
function parseStrictInput(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return { isEmpty: true, isValidNumber: false, value: null };
  }

  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue)) {
      return { isEmpty: false, isValidNumber: false, value: null };
    }
    return { isEmpty: false, isValidNumber: true, value: rawValue };
  }

  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { isEmpty: true, isValidNumber: false, value: null };
    }
    if (!NUMERIC_PATTERN.test(trimmed)) {
      return { isEmpty: false, isValidNumber: false, value: null };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      return { isEmpty: false, isValidNumber: false, value: null };
    }
    return { isEmpty: false, isValidNumber: true, value: parsed };
  }

  return { isEmpty: false, isValidNumber: false, value: null };
}

/**
 * Validates all three loan calculator fields and returns field-level errors
 * along with parsed numeric values when valid.
 */
export function validateLoanInputs({ loanAmount, interestRate, tenureMonths }) {
  const errors = {};

  const parsedAmount = parseStrictInput(loanAmount);
  if (parsedAmount.isEmpty) {
    errors.loanAmount = 'Loan amount is required.';
  } else if (!parsedAmount.isValidNumber) {
    errors.loanAmount = 'Please enter a valid numeric loan amount.';
  } else if (parsedAmount.value < 0) {
    errors.loanAmount = 'Loan amount cannot be negative.';
  } else if (parsedAmount.value === 0) {
    errors.loanAmount = 'Loan amount must be greater than 0.';
  } else if (parsedAmount.value > LOAN_LIMITS.MAX_LOAN_AMOUNT) {
    errors.loanAmount = 'Loan amount cannot exceed ₹10,00,00,000 (₹10 Crore).';
  }

  const parsedRate = parseStrictInput(interestRate);
  if (parsedRate.isEmpty) {
    errors.interestRate = 'Annual interest rate is required.';
  } else if (!parsedRate.isValidNumber) {
    errors.interestRate = 'Please enter a valid numeric interest rate.';
  } else if (parsedRate.value < 0) {
    errors.interestRate = 'Interest rate cannot be negative.';
  } else if (parsedRate.value > LOAN_LIMITS.MAX_INTEREST_RATE) {
    errors.interestRate = 'Interest rate cannot exceed 100%.';
  }

  const parsedTenure = parseStrictInput(tenureMonths);
  if (parsedTenure.isEmpty) {
    errors.tenureMonths = 'Loan tenure is required.';
  } else if (!parsedTenure.isValidNumber) {
    errors.tenureMonths = 'Please enter a valid numeric tenure in months.';
  } else if (parsedTenure.value < 0) {
    errors.tenureMonths = 'Loan tenure cannot be negative.';
  } else if (parsedTenure.value === 0) {
    errors.tenureMonths = 'Loan tenure must be at least 1 month.';
  } else if (!Number.isInteger(parsedTenure.value)) {
    errors.tenureMonths = 'Loan tenure must be a whole number in months.';
  } else if (parsedTenure.value > LOAN_LIMITS.MAX_TENURE_MONTHS) {
    errors.tenureMonths = 'Loan tenure cannot exceed 600 months (50 years).';
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    parsed: isValid
      ? {
          principal: parsedAmount.value,
          annualRate: parsedRate.value,
          tenureMonths: parsedTenure.value,
        }
      : null,
  };
}

/**
 * Calculates Monthly EMI, Total Interest Payable, Total Payment,
 * and Principal vs. Interest percentages.
 *
 * Uses expm1/log1p for numerical stability on very small interest rates.
 * Throws an Error if inputs fail validation.
 */
export function calculateEMI(loanAmount, interestRate, tenureMonths) {
  const validation = validateLoanInputs({
    loanAmount,
    interestRate,
    tenureMonths,
  });

  if (!validation.isValid) {
    const firstError = Object.values(validation.errors)[0];
    throw new Error(firstError);
  }

  const { principal, annualRate, tenureMonths: months } = validation.parsed;
  const principalAmount = roundToTwoDecimals(principal);

  let rawEmi;
  let rawTotalPayment;

  if (annualRate === 0) {
    rawEmi = principal / months;
    rawTotalPayment = principal;
  } else {
    const monthlyRate = annualRate / 12 / 100;
    // (1 + R)^N - 1 computed via expm1(N * log1p(R)) to avoid precision loss for tiny R
    const compoundGrowthMinusOne = Math.expm1(months * Math.log1p(monthlyRate));

    if (compoundGrowthMinusOne <= 0 || !Number.isFinite(compoundGrowthMinusOne)) {
      rawEmi = principal / months;
      rawTotalPayment = principal;
    } else {
      const compoundFactor = 1 + compoundGrowthMinusOne;
      rawEmi = (principal * monthlyRate * compoundFactor) / compoundGrowthMinusOne;
      rawTotalPayment = rawEmi * months;
    }
  }

  const monthlyEmi = roundToTwoDecimals(rawEmi);
  const totalPayment = roundToTwoDecimals(rawTotalPayment);
  const totalInterest = Math.max(0, roundToTwoDecimals(totalPayment - principalAmount));

  const principalPercentage =
    totalPayment > 0 ? roundToTwoDecimals((principalAmount / totalPayment) * 100) : 100;
  const interestPercentage =
    totalPayment > 0 ? Math.max(0, roundToTwoDecimals(100 - principalPercentage)) : 0;

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principalAmount,
    principalPercentage,
    interestPercentage,
  };
}

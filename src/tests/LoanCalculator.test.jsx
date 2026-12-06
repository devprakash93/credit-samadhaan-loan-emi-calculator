import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Loan EMI Calculator - UI & Integration Tests', () => {
  it('renders header, inputs, action buttons, and initial empty results state', () => {
    render(<App />);

    expect(screen.getByText('Credit Samadhaan')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /loan emi calculator/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/calculate your monthly loan repayment/i)
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/loan amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/annual interest rate/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/loan tenure/i)).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /calculate emi/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument();
    expect(screen.getByTestId('empty-results')).toBeInTheDocument();
  });

  it('allows user to enter all three values and displays calculated results on clicking Calculate EMI', async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    const tenureInput = screen.getByLabelText(/loan tenure/i);

    await user.type(amountInput, '100000');
    await user.type(rateInput, '10');
    await user.type(tenureInput, '12');

    expect(amountInput).toHaveValue('100000');
    expect(rateInput).toHaveValue('10');
    expect(tenureInput).toHaveValue('12');

    await user.click(screen.getByRole('button', { name: /calculate emi/i }));

    expect(screen.getByTestId('results-section')).toBeInTheDocument();
    expect(
      within(screen.getByTestId('result-monthly-emi')).getByText('₹8,791.59')
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('result-principal')).getByText('₹1,00,000.00')
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('result-total-interest')).getByText('₹5,499.06')
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('result-total-payment')).getByText('₹1,05,499.06')
    ).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('clears all inputs, errors, and results when Reset button is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    const tenureInput = screen.getByLabelText(/loan tenure/i);

    await user.type(amountInput, '500000');
    await user.type(rateInput, '8.5');
    await user.type(tenureInput, '60');
    await user.click(screen.getByRole('button', { name: /calculate emi/i }));

    expect(screen.getByTestId('results-section')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset/i }));

    expect(amountInput).toHaveValue('');
    expect(rateInput).toHaveValue('');
    expect(tenureInput).toHaveValue('');
    expect(screen.queryByTestId('results-section')).not.toBeInTheDocument();
    expect(screen.getByTestId('empty-results')).toBeInTheDocument();
  });

  it('displays error messages for empty and invalid inputs without calculating EMI', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Submit empty form
    await user.click(screen.getByRole('button', { name: /calculate emi/i }));
    expect(screen.getByText(/loan amount is required/i)).toBeInTheDocument();
    expect(
      screen.getByText(/annual interest rate is required/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/loan tenure is required/i)).toBeInTheDocument();
    expect(screen.queryByTestId('results-section')).not.toBeInTheDocument();

    // Enter invalid values: negative amount, alphabetic rate, decimal tenure
    await user.type(screen.getByLabelText(/loan amount/i), '-5000');
    await user.type(screen.getByLabelText(/annual interest rate/i), 'abc');
    await user.type(screen.getByLabelText(/loan tenure/i), '12.5');
    await user.click(screen.getByRole('button', { name: /calculate emi/i }));

    expect(
      screen.getByText(/loan amount cannot be negative/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/valid numeric interest rate/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/whole number in months/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('results-section')).not.toBeInTheDocument();
  });

  it('updates results correctly when inputs change after calculation', async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    const tenureInput = screen.getByLabelText(/loan tenure/i);

    await user.type(amountInput, '100000');
    await user.type(rateInput, '10');
    await user.type(tenureInput, '12');
    await user.click(screen.getByRole('button', { name: /calculate emi/i }));

    expect(
      within(screen.getByTestId('result-monthly-emi')).getByText('₹8,791.59')
    ).toBeInTheDocument();

    // Update loan amount from 100000 to 200000
    await user.clear(amountInput);
    await user.type(amountInput, '200000');

    expect(
      within(screen.getByTestId('result-monthly-emi')).getByText('₹17,583.18')
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('result-principal')).getByText('₹2,00,000.00')
    ).toBeInTheDocument();

    // Update rate to 0% and submit
    await user.clear(rateInput);
    await user.type(rateInput, '0');
    await user.click(screen.getByRole('button', { name: /calculate emi/i }));

    expect(
      within(screen.getByTestId('result-total-interest')).getByText('₹0.00')
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('result-total-payment')).getByText('₹2,00,000.00')
    ).toBeInTheDocument();
  });
});

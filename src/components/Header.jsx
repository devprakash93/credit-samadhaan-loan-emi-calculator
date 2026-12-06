import { ShieldCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="app-header">
      <div className="brand-badge">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>Credit Samadhaan</span>
      </div>
      <h1 className="app-title">Loan EMI Calculator</h1>
      <p className="app-subtitle">Calculate your monthly loan repayment</p>
    </header>
  );
}

export default Header;

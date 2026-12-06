# Loan EMI Calculator — Credit Samadhaan QA Engineer Assessment

A clean, responsive, and thoroughly tested **Loan EMI Calculator** built with React.js, Vite, and Vitest for the **Credit Samadhaan — QA Engineer (Stage 2 Assessment)**.

The project demonstrates accurate financial calculation logic, strict client-side input validation, boundary value handling, accessible UI design, and automated unit + component testing.

---

## Project Objectives

- Implement the standard reducing-balance EMI formula with accurate floating-point precision and currency rounding.
- Enforce strict client-side validation to prevent `NaN`, `Infinity`, negative values, decimal tenures, and out-of-range inputs.
- Separate business/calculation logic (`src/utils/emiCalculator.js`) from UI components for independent unit testing.
- Provide comprehensive automated unit and UI tests using **Vitest** and **React Testing Library**.
- Deliver an accessible, responsive fintech user interface inspired by Credit Samadhaan.

---

## Technologies Used

- **React 18** (Functional Components & Hooks)
- **Vite** (Development server & production bundler)
- **JavaScript (ES6+)**
- **HTML5 & CSS3** (Responsive Grid/Flexbox layout, custom properties)
- **Lucide React** (Lightweight UI icons)
- **Vitest** (Unit and integration test runner)
- **React Testing Library & `@testing-library/jest-dom`** (Component and user interaction testing)

---

## Features

- **Three Core Inputs**:
  - **Loan Amount (₹)**: Positive numerical values up to `₹10,00,00,000` (₹10 Crore).
  - **Annual Interest Rate (%)**: Supports integers, decimals (e.g., `8.5%`, `9.75%`), and `0%` interest up to `100%` p.a.
  - **Loan Tenure (Months)**: Positive whole numbers from `1` to `600` months (50 years).
- **Real-Time & On-Submit Validation**: Inline field-level error messages with `role="alert"` and `aria-invalid` support.
- **Four Summary Cards**: Monthly EMI, Principal Amount, Total Interest, and Total Payment formatted in Indian Rupees (`en-IN` locale).
- **Visual Payment Breakdown**: Interactive SVG donut chart and proportional progress bar comparing Principal vs. Total Interest.
- **Reset Functionality**: Clears all inputs, validation errors, and calculated results in one click.
- **Responsive & Accessible**: Works across desktop, tablet, and mobile viewports with full keyboard navigation.

---

## EMI Calculation Formula

### Standard Reducing Balance Formula

$$\text{EMI} = \frac{P \times R \times (1 + R)^N}{(1 + R)^N - 1}$$

Where:
- **P** = Principal Loan Amount (in ₹)
- **R** = Monthly Interest Rate = $\frac{\text{Annual Interest Rate}}{12 \times 100}$
- **N** = Loan Tenure in Months

### Zero Interest Rate (`0%`)

$$\text{EMI} = \frac{P}{N}$$

### Summary Metrics

- **Total Payment** = $\text{EMI} \times N$ (with `0%` exact principal preservation)
- **Total Interest** = $\text{Total Payment} - P$
- All currency outputs are rounded to 2 decimal places (`roundToTwoDecimals`) and computed using `Math.expm1(N * Math.log1p(R))` to preserve floating-point precision on very small interest rates.

---

## Input Validation Rules

| Field | Required | Allowed Type / Format | Minimum | Maximum | Edge Cases Handled |
| --- | --- | --- | --- | --- | --- |
| **Loan Amount (₹)** | Yes | Positive number (decimals allowed) | `> 0` | `₹10,00,00,000` (₹10 Crore) | Empty, `0`, negative, alphabetic (`abc`), `NaN`/`Infinity`, exceeds max |
| **Annual Interest Rate (%)** | Yes | Non-negative number (decimals allowed) | `0` | `100` | Empty, `0%`, tiny rates (`0.0001%`), negative, alphabetic, exceeds max |
| **Loan Tenure (Months)** | Yes | Positive whole integer | `1` | `600` (50 years) | Empty, `0`, negative, decimal (`12.5`), alphabetic, exceeds max |

---

## Project Folder Structure

```text
loan-emi-calculator/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── EMIChart.jsx        # SVG donut chart & progress bar breakdown
│   │   ├── Header.jsx          # Credit Samadhaan branding & title
│   │   ├── LoanForm.jsx        # Inputs, validation errors & Calculate/Reset buttons
│   │   └── ResultCard.jsx      # Reusable metric summary card
│   ├── tests/
│   │   ├── emiCalculator.test.js   # Unit tests for calculation & validation logic
│   │   ├── LoanCalculator.test.jsx # UI/integration tests with React Testing Library
│   │   └── setup.js                # Jest-DOM test setup
│   ├── utils/
│   │   └── emiCalculator.js    # Pure validation, EMI calculation & INR formatting
│   ├── App.css                 # Application styling & responsive breakpoints
│   ├── App.jsx                 # Main calculator state & layout
│   ├── index.css               # Global theme tokens & base styles
│   └── main.jsx                # React entry point
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## Installation & Running Locally

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)

### 1. Clone the Repository

```bash
git clone <your-public-repository-url>
cd loan-emi-calculator
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Development Server

```bash
npm run dev
```

Open the local URL shown in the terminal (typically `http://localhost:5173`) in your browser.

### 4. Build for Production

```bash
npm run build
npm run preview
```

---

## Running Automated Tests

Execute the full Vitest + React Testing Library test suite:

```bash
npm test
```

Run tests in watch mode during development:

```bash
npm run test:watch
```

---

## Test Scenarios & Expected Results

### 1. Calculation Unit Tests (`src/tests/emiCalculator.test.js`)

| ID | Scenario | Inputs (`P`, `Rate`, `N`) | Expected Result |
| --- | --- | --- | --- |
| TC-01 | Normal interest rate | `100000`, `10%`, `12` | EMI: `₹8,791.59`, Total Payment: `₹1,05,499.06`, Interest: `₹5,499.06` |
| TC-02 | Zero interest rate (even) | `120000`, `0%`, `12` | EMI: `₹10,000.00`, Total Payment: `₹1,20,000.00`, Interest: `₹0.00` |
| TC-03 | Zero interest rate (repeating) | `100000`, `0%`, `3` | EMI: `₹33,333.33`, Total Payment: `₹1,00,000.00`, Interest: `₹0.00` |
| TC-04 | Decimal interest rate | `500000`, `8.5%`, `60` | EMI: `₹10,258.27`, Total Payment: `₹6,15,495.94`, Interest: `₹1,15,495.94` |
| TC-05 | Short tenure (1 month) | `10000`, `12%`, `1` | EMI: `₹10,100.00`, Total Payment: `₹10,100.00`, Interest: `₹100.00` |
| TC-06 | Long tenure (360 months) | `5000000`, `8.5%`, `360` | EMI: `₹38,445.67`, Total Payment: `₹1,38,40,442.70`, Interest: `₹88,40,442.70` |
| TC-07 | Accounting identity check | Multiple scenarios | `Principal + Total Interest === Total Payment` |
| TC-08 | Very small interest rate | `100000`, `0.0001%`, `12` | Finite EMI without `NaN` or `Infinity` |

### 2. Validation Unit Tests (`src/tests/emiCalculator.test.js`)

| ID | Scenario | Input Tested | Expected Result |
| --- | --- | --- | --- |
| TV-01 | Empty inputs | `""`, `""`, `""` | Field-specific required error messages |
| TV-02 | Negative loan amount | `-50000` | `"Loan amount cannot be negative."` |
| TV-03 | Negative interest rate | `-2.5` | `"Interest rate cannot be negative."` |
| TV-04 | Negative tenure | `-6` | `"Loan tenure cannot be negative."` |
| TV-05 | Zero loan amount | `0` | `"Loan amount must be greater than 0."` |
| TV-06 | Zero tenure | `0` | `"Loan tenure must be at least 1 month."` |
| TV-07 | Decimal tenure | `12.5` | `"Loan tenure must be a whole number in months."` |
| TV-08 | Alphabetic / invalid text | `"abc"`, `"10%"`, `"12months"` | `"Please enter a valid numeric ..."` error messages |
| TV-09 | Exceeding maximum limits | `100000001`, `101`, `601` | `"cannot exceed ..."` boundary errors |
| TV-10 | `NaN` / `Infinity` guard | `NaN`, `Infinity` | Throws validation error; never returns `NaN` or `Infinity` |

### 3. UI & Integration Tests (`src/tests/LoanCalculator.test.jsx`)

| ID | Scenario | Expected Behavior |
| --- | --- | --- |
| UI-01 | Initial render | Header, 3 labeled inputs, Calculate/Reset buttons, and empty state render |
| UI-02 | Enter values & calculate | Entering valid values and clicking **Calculate EMI** displays all 4 cards and chart |
| UI-03 | Reset workflow | Clicking **Reset** clears all inputs and hides results back to empty state |
| UI-04 | Invalid form submission | Displays inline field errors and does not display calculation results |
| UI-05 | Dynamic input updates | Modifying inputs updates displayed EMI, Principal, Interest, and Total Payment |

---

## Screenshots

> Add screenshots after running the application locally (`npm run dev`).

- **Desktop View (Calculation Results & Chart)**: `![Desktop Calculator View](./docs/screenshot-desktop.png)`
- **Validation Error State**: `![Validation Error State](./docs/screenshot-validation.png)`
- **Mobile Responsive View**: `![Mobile Responsive View](./docs/screenshot-mobile.png)`

---

## Uploading to a Public GitHub Repository

1. Initialize Git in the project root (if not already initialized):
   ```bash
   git init
   ```
2. Stage and commit all project files:
   ```bash
   git add .
   git commit -m "feat: implement Loan EMI Calculator with validation and Vitest suite"
   ```
3. Create a new **public** repository on GitHub (for example, `credit-samadhaan-loan-emi-calculator`).
4. Link the remote and push the `main` branch:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/credit-samadhaan-loan-emi-calculator.git
   git push -u origin main
   ```

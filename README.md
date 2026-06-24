# Decentralized Instant Loan Platform

⚠️ **Disclaimer:** This project is for educational purposes only. The smart contracts are NOT audited. Use at your own risk.

A decentralized application (dApp) that allows users to instantly create and fund loans on the blockchain.

## Prerequisites

- **Node.js**
- **Ganache** (for local blockchain)
- **MetaMask** extension installed in your browser

## Installation

1. Clone the repository and navigate to the project directory (if not already there):
   ```bash
   cd Decentralized-Instant-Loan-Platform
   ```

2. Install the necessary dependencies:
   ```bash
   npm install
   ```

## Smart Contract Deployment

1. Open **Ganache** and start a local workspace.
2. Import at least 2 Ganache accounts into your MetaMask (name one as **Lender** and the other as **Borrower**).
3. Compile the smart contracts:
   ```bash
   npx hardhat compile
   ```
4. Deploy the contracts to your local Ganache network:
   ```bash
   npx hardhat run scripts/deploy.js --network ganache
   ```
   *Note: Save the `LoanFactory` address printed in the console.*

## Frontend Setup

1. Open the frontend configuration files:
   - `frontend/app.js`
   - `frontend/lender.js`
2. Replace the `"PASTE ADDRESS"` placeholder with the deployed `LoanFactory` contract address you saved earlier.
3. In `frontend/lender.js`, set `LENDER_ADDRESS` to the address of your **Lender** account in MetaMask.
4. Navigate to the frontend directory and start a local server:
   ```bash
   cd frontend
   npx serve
   ```
5. Open your browser to the URL provided by `npx serve` (usually `http://localhost:3000`).

## Usage

- **Connecting Accounts:** Remember to change and connect to the exact account (Lender or Borrower) in MetaMask before executing specific functions.
- **Borrower:** Can request new loans and repay them once funded.
- **Lender:** Has the authority to view pending loan requests and fund them.

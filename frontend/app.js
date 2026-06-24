let provider;
let signer;
let factory;
let selectedLoan = null;

const factoryAddress = "PASTE ADDRESS";

/* ================= INTEREST TABLE ================= */

const interestTable = [
  { min: 1, max: 3, rates: { 6: 13.4, 12: 25.8, 24: 54.2, 36: 86.5 }},
  { min: 4, max: 8, rates: { 6: 12.9, 12: 24.5, 24: 49.8, 36: 79.2 }},
  { min: 9, max: 14, rates: { 6: 11.8, 12: 22.4, 24: 46.5, 36: 71.8 }},
  { min: 14, max: 20, rates: { 6: 10.5, 12: 20.6, 24: 42.2, 36: 65.5 }}
];

/* ================= ABI ================= */

const factoryAbi = [
  "function createLoan(uint,uint,uint)",
  "function getAllLoans() view returns (address[])"
];

const loanAbi = [
  "function borrower() view returns (address)",
  "function principal() view returns (uint)",
  "function totalRepayment() view returns (uint)",
  "function status() view returns (uint)",
  "function fundLoan() payable",
  "function withdrawLoan()",
  "function repayLoan() payable"
];

const statusText = ["Chờ xét duyệt", "Đã giải ngân", "Đã nhận tiền", "Đã tất toán"];

/* ================= CONNECT ================= */

async function connect() {
  provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();

  document.getElementById("account").innerText =
    await signer.getAddress();

  factory = new ethers.Contract(factoryAddress, factoryAbi, signer);
  await loadLoans();
}

/* ================= ACCOUNT SWITCH ================= */

if (window.ethereum) {
  window.ethereum.on("accountsChanged", async () => {
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    document.getElementById("account").innerText =
      await signer.getAddress();
    factory = new ethers.Contract(factoryAddress, factoryAbi, signer);
    await loadLoans();
  });
}

/* ================= CALCULATE ================= */

function calculateLoan() {
  const amount = Number(document.getElementById("amount").value);
  const months = Number(document.querySelector(".term.active").dataset.months);
  const row = interestTable.find(r => amount >= r.min && amount <= r.max);
  const rate = row.rates[months];

  const interest = amount * (rate / 100);
  const total = amount + interest;
  const monthly = total / months;

  document.getElementById("principalView").innerText = amount.toFixed(2) + " ETH";
  document.getElementById("interestView").innerText = interest.toFixed(2) + " ETH";
  document.getElementById("totalView").innerText = total.toFixed(2) + " ETH";
  document.getElementById("monthlyView").innerText = monthly.toFixed(4) + " ETH";

  return { interest, months };
}

/* ================= CREATE ================= */

async function createLoan() {
  const amount = Number(document.getElementById("amount").value);
  const { interest, months } = calculateLoan();

  await factory.createLoan(
    ethers.parseEther(amount.toString()),
    ethers.parseEther(interest.toString()),
    months
  );

  await loadLoans();
}

/* ================= LOAD ================= */

async function loadLoans() {
  const loans = await factory.getAllLoans();
  const list = document.getElementById("loanList");
  list.innerHTML = "";

  const current = (await signer.getAddress()).toLowerCase();
  let count = 0;

  for (let i = 0; i < loans.length; i++) {
    const loan = new ethers.Contract(loans[i], loanAbi, signer);
    const borrower = (await loan.borrower()).toLowerCase();

    // 🔐 ONLY SHOW OWN LOANS
    if (borrower !== current) continue;

    count++;
    const opt = document.createElement("option");
    opt.value = loans[i];
    opt.text = `Khoản vay ${count}`;
    list.appendChild(opt);
  }

  if (count === 0) {
    list.innerHTML = "<option>Chưa có khoản vay</option>";
    return;
  }

  list.value = list.options[0].value;
  await selectLoan();
}


/* ================= SELECT ================= */

async function selectLoan() {
  const addr = document.getElementById("loanList").value;
  selectedLoan = new ethers.Contract(addr, loanAbi, signer);

  const principal = await selectedLoan.principal();
  const total = await selectedLoan.totalRepayment();
  const status = Number(await selectedLoan.status());
  const borrower = (await selectedLoan.borrower()).toLowerCase();
  const current = (await signer.getAddress()).toLowerCase();

  // ===== UI =====
  document.getElementById("loanPrincipal").innerText =
    ethers.formatEther(principal) + " ETH";
  document.getElementById("loanTotal").innerText =
    ethers.formatEther(total) + " ETH";
  document.getElementById("loanStatus").innerText =
    statusText[status];

  // ===== GET BUTTONS SAFELY =====
  const withdrawBtn = document.getElementById("withdrawBtn");
  const repayBtn = document.getElementById("repayBtn");

  // ===== RESET =====
  withdrawBtn.disabled = true;
  repayBtn.disabled = true;

  // ===== BORROWER RULES =====

  // 🟡 Withdraw only after funded
  if (current === borrower && status === 1) {
    withdrawBtn.disabled = false;
  }

  // 🔵 Repay only after withdrawn
  if (current === borrower && status === 2) {
    repayBtn.disabled = false;
  }
}



/* ================= ACTIONS ================= */

async function fundLoan() {
  const principal = await selectedLoan.principal();
  await selectedLoan.fundLoan({ value: principal });
  await selectLoan();
}

async function withdrawLoan() {
  await selectedLoan.withdrawLoan();
  await selectLoan();
}

async function repayLoan() {
  const total = await selectedLoan.totalRepayment();
  await selectedLoan.repayLoan({ value: total });
  await selectLoan();
}

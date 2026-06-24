let provider, signer, factory;

const LENDER_ADDRESS = "PASTE ADDRESS"; // 🔴 YOUR LENDER WALLET

const factoryAddress = "PASTE ADDRESS";

const factoryAbi = [
  "function getAllLoans() view returns (address[])"
];

const loanAbi = [
  "function borrower() view returns (address)",
  "function principal() view returns (uint)",
  "function status() view returns (uint)",
  "function fundLoan() payable"
];

const statusText = [
  "Chờ xét duyệt",
  "Đã giải ngân",
  "Đã nhận tiền",
  "Đã tất toán"
];

async function connect() {
  provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();

  const current = (await signer.getAddress()).toLowerCase();

  // 🚫 BLOCK NON-LENDER
  if (current !== LENDER_ADDRESS.toLowerCase()) {
    alert("❌ Bạn không có quyền nhân viên ");
    document.body.innerHTML = "<h2 style='text-align:center'>Access denied</h2>";
    return;
  }

  document.getElementById("account").innerText = current;
  factory = new ethers.Contract(factoryAddress, factoryAbi, signer);

  loadLoanHistory();
}

async function loadLoanHistory() {
  const loans = await factory.getAllLoans();
  const tbody = document.getElementById("loanTable");
  tbody.innerHTML = "";

  for (let i = 0; i < loans.length; i++) {
    const loan = new ethers.Contract(loans[i], loanAbi, signer);

    const borrower = await loan.borrower();
    const principal = ethers.formatEther(await loan.principal());
    const status = Number(await loan.status());

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${principal}</td>
      <td>${borrower.slice(0,6)}...${borrower.slice(-4)}</td>
      <td>${new Date().toLocaleString()}</td>
      <td class="status-${status}">${statusText[status]}</td>
      <td>
        ${
          status === 0
            ? `<button class="fund-btn" onclick="fund('${loans[i]}','${principal}')">Giải ngân</button>`
            : "-"
        }
      </td>
    `;

    tbody.appendChild(tr);
  }
}

async function fund(addr, amount) {
  const loan = new ethers.Contract(addr, loanAbi, signer);
  await loan.fundLoan({ value: ethers.parseEther(amount) });
  loadLoanHistory();
}

const hre = require("hardhat");

async function main() {
  const Factory = await hre.ethers.getContractFactory("LoanFactory");
  const factory = await Factory.deploy();

  await factory.waitForDeployment();
  console.log("LoanFactory deployed to:", await factory.getAddress());
}

main();

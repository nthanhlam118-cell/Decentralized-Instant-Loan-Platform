// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Loan.sol";

contract LoanFactory {
    address[] public loans;

    event LoanCreated(
        address loan,
        address borrower,
        uint principal,
        uint interest,
        uint durationMonths
    );

    function createLoan(
        uint principal,
        uint interest,
        uint durationMonths
    ) external {
        require(principal >= 1 ether && principal <= 20 ether, "Amount out of range");

        Loan loan = new Loan(
            msg.sender,
            principal,
            interest,
            durationMonths
        );

        loans.push(address(loan));

        emit LoanCreated(
            address(loan),
            msg.sender,
            principal,
            interest,
            durationMonths
        );
    }

    function getAllLoans() external view returns (address[] memory) {
        return loans;
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Loan {
    address public borrower;
    address public lender;

    uint public principal;
    uint public interest;
    uint public totalRepayment;
    uint public durationMonths;

    enum Status {
        Requested,
        Funded,
        Withdrawn,
        Repaid
    }

    Status public status;

    constructor(
        address _borrower,
        uint _principal,
        uint _interest,
        uint _durationMonths
    ) {
        borrower = _borrower;
        principal = _principal;
        interest = _interest;
        durationMonths = _durationMonths;
        totalRepayment = _principal + _interest;
        status = Status.Requested;
    }

    function fundLoan() external payable {
        require(status == Status.Requested, "Not requestable");
        require(msg.value == principal, "Wrong principal");
        require(msg.sender != borrower, "Borrower cannot fund");

        lender = msg.sender;
        status = Status.Funded;
    }

    function withdrawLoan() external {
        require(msg.sender == borrower, "Only borrower");
        require(status == Status.Funded, "Not funded");

        status = Status.Withdrawn;
        payable(borrower).transfer(principal);
    }

    function repayLoan() external payable {
        require(msg.sender == borrower, "Only borrower");
        require(status == Status.Withdrawn, "Not withdrawn");
        require(msg.value == totalRepayment, "Wrong amount");

        status = Status.Repaid;
        payable(lender).transfer(msg.value);
    }
}

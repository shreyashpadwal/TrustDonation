// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Campaign is ReentrancyGuard {
    address public owner;
    string public title;
    string public description;
    uint256 public goalAmount;
    uint256 public totalRaised;
    bool public isActive;

    struct Milestone {
        string description;
        uint256 amount;
        bool completed;
        string proofHash;
    }

    Milestone[] public milestones;
    mapping(address => uint256) public donations;

    event DonationReceived(address indexed donor, uint256 amount);
    event MilestoneAdded(uint256 indexed milestoneId, string description, uint256 amount);
    event ProofUploaded(uint256 indexed milestoneId, string proofHash);
    event FundsReleased(uint256 indexed milestoneId, uint256 amount);

    constructor(
        address _owner,
        string memory _title,
        string memory _description,
        uint256 _goalAmount
    ) {
        owner = _owner;
        title = _title;
        description = _description;
        goalAmount = _goalAmount;
        isActive = true;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    function addMilestone(string memory _description, uint256 _amount) external onlyOwner {
        require(isActive, "Campaign is not active");
        uint256 totalMilestoneAmount = 0;
        for (uint256 i = 0; i < milestones.length; i++) {
            totalMilestoneAmount += milestones[i].amount;
        }
        require(totalMilestoneAmount + _amount <= goalAmount, "Milestones exceed goal");

        milestones.push(Milestone({
            description: _description,
            amount: _amount,
            completed: false,
            proofHash: ""
        }));

        emit MilestoneAdded(milestones.length - 1, _description, _amount);
    }

    function donate() external payable nonReentrant {
        require(isActive, "Campaign is not active");
        require(msg.value > 0, "Donation must be greater than 0");

        donations[msg.sender] += msg.value;
        totalRaised += msg.value;

        emit DonationReceived(msg.sender, msg.value);
    }

    function uploadProof(uint256 _milestoneId, string memory _proofHash) external onlyOwner {
        require(_milestoneId < milestones.length, "Invalid milestone ID");
        require(!milestones[_milestoneId].completed, "Milestone already completed");

        milestones[_milestoneId].proofHash = _proofHash;
        emit ProofUploaded(_milestoneId, _proofHash);
    }

    function releaseFunds(uint256 _milestoneId) external onlyOwner nonReentrant {
        require(_milestoneId < milestones.length, "Invalid milestone ID");
        Milestone storage m = milestones[_milestoneId];
        require(!m.completed, "Milestone already completed");
        require(bytes(m.proofHash).length > 0, "Proof must be uploaded first");
        
        // To release funds, we check the total balance of the contract rather than totalRaised
        // because we might have multiple milestones. We also need to ensure we have enough balance.
        require(address(this).balance >= m.amount, "Insufficient balance in contract");

        m.completed = true;
        
        // Transfer funds
        (bool success, ) = payable(owner).call{value: m.amount}("");
        require(success, "Transfer failed");

        emit FundsReleased(_milestoneId, m.amount);
    }

    function getMilestones() external view returns (Milestone[] memory) {
        return milestones;
    }
    
    function getSummary() external view returns (
        address, string memory, string memory, uint256, uint256, bool, uint256
    ) {
        return (
            owner,
            title,
            description,
            goalAmount,
            totalRaised,
            isActive,
            milestones.length
        );
    }
}

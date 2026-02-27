// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Campaign.sol";

contract CharityPlatform {
    address[] public deployedCampaigns;

    event CampaignCreated(address indexed campaignAddress, address indexed owner, string title, uint256 goalAmount);

    function createCampaign(string memory _title, string memory _description, uint256 _goalAmount) external {
        Campaign newCampaign = new Campaign(msg.sender, _title, _description, _goalAmount);
        deployedCampaigns.push(address(newCampaign));

        emit CampaignCreated(address(newCampaign), msg.sender, _title, _goalAmount);
    }

    function getDeployedCampaigns() external view returns (address[] memory) {
        return deployedCampaigns;
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DeathSwitch {
    address public owner;
    address public nominee;
    uint256 public lastActive;
    uint256 public inactivityPeriod;

    event NomineeSet(address indexed nominee);
    event HeartbeatSent(address indexed owner, uint256 timestamp);
    event AssetsClaimed(address indexed nominee, uint256 amount);

    constructor() payable {
        owner = msg.sender;
        lastActive = block.timestamp;
        inactivityPeriod = 60; 
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    function setNominee(address _nominee) external onlyOwner {
        require(_nominee != address(0), "Invalid nominee address");
        require(_nominee != owner, "Nominee cannot be owner");
        nominee = _nominee;
        emit NomineeSet(_nominee);
    }

    function heartbeat() external onlyOwner {
        lastActive = block.timestamp;
        emit HeartbeatSent(msg.sender, block.timestamp);
    }

    function canClaim() external view returns (bool) {
        return nominee != address(0) && block.timestamp > lastActive + inactivityPeriod;
    }

    function claim() external {
        require(msg.sender == nominee, "Only nominee can claim");
        require(block.timestamp > lastActive + inactivityPeriod, "Owner is still active");

        uint256 balance = address(this).balance;
        emit AssetsClaimed(msg.sender, balance);

        (bool sent, ) = payable(nominee).call{value: balance}("");
        require(sent, "Transfer failed");
    }

    receive() external payable {}
}

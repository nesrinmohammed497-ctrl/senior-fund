// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title SeniorFund
/// @notice Transparent fund for a student committee. Contributions and
///         spending are recorded publicly, and every spending request
///         needs 3 of 5 committee approvals before it counts as spent.
/// @dev Amounts are plain numbers in ETB. This records payments made by
///      cash/Telebirr/bank; it does not move real crypto.
contract SeniorFund {
    struct Contribution {
        uint256 id;
        string contributor;
        uint256 amount;
        string paymentRef;
        uint256 timestamp;
        address recordedBy;
    }

    struct Request {
        uint256 id;
        string purpose;
        string payee;
        uint256 amount;
        address createdBy;
        uint256 approvals;
        bool executed;
        uint256 timestamp;
    }

    uint256 public constant requiredApprovals = 3;

    address[] private committee;
    mapping(address => bool) public isCommittee;

    uint256 public totalContributed;
    uint256 public totalSpent;

    Contribution[] private contributions;
    Request[] private requests;

    // requestId => member => approved?
    mapping(uint256 => mapping(address => bool)) public hasApproved;

    event ContributionRecorded(uint256 indexed id, string contributor, uint256 amount, string paymentRef);
    event RequestCreated(uint256 indexed id, string purpose, string payee, uint256 amount);
    event Approved(uint256 indexed id, address indexed member, uint256 approvals);
    event Executed(uint256 indexed id, uint256 amount);

    modifier onlyCommittee() {
        require(isCommittee[msg.sender], "Only committee members");
        _;
    }

    constructor(address[] memory members) {
        require(members.length == 5, "Need exactly 5 committee members");
        for (uint256 i = 0; i < members.length; i++) {
            require(members[i] != address(0), "Invalid address");
            require(!isCommittee[members[i]], "Duplicate member");
            isCommittee[members[i]] = true;
            committee.push(members[i]);
        }
    }

    // ---------- Actions ----------

    function recordContribution(
        string calldata contributor,
        uint256 amount,
        string calldata paymentRef
    ) external onlyCommittee {
        require(amount > 0, "Amount must be above zero");
        require(bytes(contributor).length > 0, "Contributor name required");

        uint256 id = contributions.length;
        contributions.push(
            Contribution(id, contributor, amount, paymentRef, block.timestamp, msg.sender)
        );
        totalContributed += amount;

        emit ContributionRecorded(id, contributor, amount, paymentRef);
    }

    function createRequest(
        string calldata purpose,
        string calldata payee,
        uint256 amount
    ) external onlyCommittee {
        require(amount > 0, "Amount must be above zero");
        require(bytes(purpose).length > 0, "Purpose required");
        require(amount <= balance(), "Not enough funds");

        uint256 id = requests.length;
        requests.push(Request(id, purpose, payee, amount, msg.sender, 0, false, block.timestamp));

        emit RequestCreated(id, purpose, payee, amount);
    }

    function approve(uint256 id) external onlyCommittee {
        require(id < requests.length, "Request not found");
        Request storage r = requests[id];
        require(!r.executed, "Already executed");
        require(!hasApproved[id][msg.sender], "You already approved");

        hasApproved[id][msg.sender] = true;
        r.approvals += 1;
        emit Approved(id, msg.sender, r.approvals);

        if (r.approvals >= requiredApprovals) {
            require(balance() >= r.amount, "Not enough funds");
            r.executed = true;
            totalSpent += r.amount;
            emit Executed(id, r.amount);
        }
    }

    // ---------- Read functions ----------

    function balance() public view returns (uint256) {
        return totalContributed - totalSpent;
    }

    function getCommittee() external view returns (address[] memory) {
        return committee;
    }

    function getContributionCount() external view returns (uint256) {
        return contributions.length;
    }

    function getContribution(uint256 i)
        external
        view
        returns (
            uint256 id,
            string memory contributor,
            uint256 amount,
            string memory paymentRef,
            uint256 timestamp,
            address recordedBy
        )
    {
        require(i < contributions.length, "Not found");
        Contribution storage c = contributions[i];
        return (c.id, c.contributor, c.amount, c.paymentRef, c.timestamp, c.recordedBy);
    }

    function getRequestCount() external view returns (uint256) {
        return requests.length;
    }

    function getRequest(uint256 i)
        external
        view
        returns (
            uint256 id,
            string memory purpose,
            string memory payee,
            uint256 amount,
            address createdBy,
            uint256 approvals,
            bool executed,
            uint256 timestamp
        )
    {
        require(i < requests.length, "Not found");
        Request storage r = requests[i];
        return (r.id, r.purpose, r.payee, r.amount, r.createdBy, r.approvals, r.executed, r.timestamp);
    }
}
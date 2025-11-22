// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract LandLease {


    enum LeaseStatus {
        None,
        Active,
        Completed,
        Cancelled
    }

    struct LandParcel {
        uint256 id;
        address owner;
        string location;
        string sizeInfo;
        string description;

        // IPFS media
        string imageCid;   
        string docCid;     

        uint256 monthlyRent;
        uint256 securityDeposit;
        bool isListed;
        bool isLeased;
        uint256 currentLeaseId;
    }

    struct Lease {
        uint256 id;
        uint256 landId;
        address owner;
        address tenant;
        uint256 monthlyRent;
        uint256 securityDeposit;
        uint256 startTimestamp;
        uint256 durationMonths;
        uint256 paidMonths;
        LeaseStatus status;

        
        bool tenantRequestedEnd;
        bool ownerRequestedEnd;
    }


    uint256 private nextLandId = 1;
    uint256 private nextLeaseId = 1;

    mapping(uint256 => LandParcel) public lands;   
    mapping(uint256 => Lease) public leases;       

    
    mapping(address => uint256) public ownerBalances;
    mapping(address => uint256) public tenantBalances;

    event LandRegistered(uint256 indexed landId, address indexed owner);
    event LandListed(uint256 indexed landId, uint256 monthlyRent, uint256 securityDeposit);
    event LeaseStarted(uint256 indexed leaseId, uint256 indexed landId, address indexed tenant);
    event RentPaid(uint256 indexed leaseId, address indexed tenant, uint256 amount, uint256 paidMonths);
    event LeaseEnded(uint256 indexed leaseId, uint256 indexed landId, address owner, address tenant);
    event EndRequested(uint256 indexed leaseId, address indexed requester);


    modifier onlyLandOwner(uint256 landId) {
        require(lands[landId].owner == msg.sender, "Not land owner");
        _;
    }

    modifier onlyLeaseParticipant(uint256 leaseId) {
        Lease storage lease = leases[leaseId];
        require(
            lease.owner == msg.sender || lease.tenant == msg.sender,
            "Not part of this lease"
        );
        _;
    }


    function registerLand(
        string memory _location,
        string memory _sizeInfo,
        string memory _description
    ) external returns (uint256) {
        uint256 landId = nextLandId;
        nextLandId++;

        lands[landId] = LandParcel({
            id: landId,
            owner: msg.sender,
            location: _location,
            sizeInfo: _sizeInfo,
            description: _description,
            imageCid: "",
            docCid: "",
            monthlyRent: 0,
            securityDeposit: 0,
            isListed: false,
            isLeased: false,
            currentLeaseId: 0
        });

        emit LandRegistered(landId, msg.sender);
        return landId;
    }

    function listLandForLease(
        uint256 landId,
        uint256 _monthlyRent,
        uint256 _securityDeposit
    ) external onlyLandOwner(landId) {
        LandParcel storage land = lands[landId];
        require(!land.isLeased, "Land already leased");
        require(_monthlyRent > 0, "Rent must be > 0");

        land.monthlyRent = _monthlyRent;
        land.securityDeposit = _securityDeposit;
        land.isListed = true;

        emit LandListed(landId, _monthlyRent, _securityDeposit);
    }


    function setLandMedia(
        uint256 landId,
        string memory _imageCid,
        string memory _docCid
    ) external onlyLandOwner(landId) {
        LandParcel storage land = lands[landId];
        require(land.id != 0, "Land does not exist");

        land.imageCid = _imageCid;
        land.docCid = _docCid;
    }

    function getLandMedia(uint256 landId)
        external
        view
        returns (string memory imageCid, string memory docCid)
    {
        LandParcel storage land = lands[landId];
        require(land.id != 0, "Land does not exist");
        return (land.imageCid, land.docCid);
    }


    function startLease(
        uint256 landId,
        uint256 _durationMonths
    ) external payable returns (uint256) {
        LandParcel storage land = lands[landId];
        require(land.id != 0, "Land does not exist");
        require(land.isListed, "Land not listed");
        require(!land.isLeased, "Already leased");
        require(_durationMonths > 0, "Duration must be > 0");

        uint256 requiredAmount = land.securityDeposit + land.monthlyRent;
        require(msg.value == requiredAmount, "Incorrect initial payment");

        uint256 leaseId = nextLeaseId;
        nextLeaseId++;

        leases[leaseId] = Lease({
            id: leaseId,
            landId: landId,
            owner: land.owner,
            tenant: msg.sender,
            monthlyRent: land.monthlyRent,
            securityDeposit: land.securityDeposit,
            startTimestamp: block.timestamp,
            durationMonths: _durationMonths,
            paidMonths: 1, // first month paid now
            status: LeaseStatus.Active,
            tenantRequestedEnd: false,
            ownerRequestedEnd: false
        });

        land.isLeased = true;
        land.currentLeaseId = leaseId;

        payable(land.owner).transfer(land.monthlyRent);

        emit LeaseStarted(leaseId, landId, msg.sender);
        emit RentPaid(leaseId, msg.sender, land.monthlyRent, 1);

        return leaseId;
    }


    function payMonthlyRent(uint256 leaseId) external payable {
        Lease storage lease = leases[leaseId];
        require(lease.status == LeaseStatus.Active, "Lease not active");
        require(msg.sender == lease.tenant, "Only tenant can pay");
        require(msg.value == lease.monthlyRent, "Incorrect rent amount");
        require(lease.paidMonths < lease.durationMonths, "All months already paid");

        lease.paidMonths += 1;

        payable(lease.owner).transfer(msg.value);

        emit RentPaid(leaseId, msg.sender, msg.value, lease.paidMonths);
    }

    
    function endLease(uint256 leaseId) external onlyLeaseParticipant(leaseId) {
        Lease storage lease = leases[leaseId];
        require(lease.status == LeaseStatus.Active, "Lease not active");
        require(
            lease.paidMonths >= lease.durationMonths,
            "Full rent not paid yet"
        );

        _finishLease(leaseId);
    }

    
    function requestEndLease(uint256 leaseId)
        external
        onlyLeaseParticipant(leaseId)
    {
        Lease storage lease = leases[leaseId];
        require(lease.status == LeaseStatus.Active, "Lease not active");

        if (msg.sender == lease.tenant) {
            lease.tenantRequestedEnd = true;
        } else if (msg.sender == lease.owner) {
            lease.ownerRequestedEnd = true;
        }

        emit EndRequested(leaseId, msg.sender);
    }

    
    function confirmEndLease(uint256 leaseId)
        external
        onlyLeaseParticipant(leaseId)
    {
        Lease storage lease = leases[leaseId];
        require(lease.status == LeaseStatus.Active, "Lease not active");

        if (msg.sender == lease.tenant) {
            require(lease.ownerRequestedEnd, "Owner has not requested end");
        } else if (msg.sender == lease.owner) {
            require(lease.tenantRequestedEnd, "Tenant has not requested end");
        }

        _finishLease(leaseId);
    }

    
    function _finishLease(uint256 leaseId) internal {
        Lease storage lease = leases[leaseId];
        require(lease.status == LeaseStatus.Active, "Lease not active");

        lease.status = LeaseStatus.Completed;

        LandParcel storage land = lands[lease.landId];
        land.isLeased = false;
        land.currentLeaseId = 0;
        land.isListed = false;

        uint256 deposit = lease.securityDeposit;

        if (deposit > 0) {
            bool isEarly = lease.paidMonths < lease.durationMonths;

            if (isEarly) {
                // Early end: split deposit 50/50
                uint256 ownerPart = deposit / 2;
                uint256 tenantPart = deposit - ownerPart;
                ownerBalances[lease.owner] += ownerPart;
                tenantBalances[lease.tenant] += tenantPart;
            } else {
                // Full completion: deposit refunded to tenant
                tenantBalances[lease.tenant] += deposit;
            }

            
            lease.securityDeposit = 0;
        }

        emit LeaseEnded(leaseId, lease.landId, lease.owner, lease.tenant);
    }

    

    function withdrawOwnerBalance() external {
        uint256 amount = ownerBalances[msg.sender];
        require(amount > 0, "Nothing to withdraw");
        ownerBalances[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
    }

    function withdrawTenantBalance() external {
        uint256 amount = tenantBalances[msg.sender];
        require(amount > 0, "Nothing to withdraw");
        tenantBalances[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
    }

    

    function getLand(uint256 landId)
        external
        view
        returns (
            uint256 id,
            address owner,
            string memory location,
            string memory sizeInfo,
            string memory description,
            uint256 monthlyRent,
            uint256 securityDeposit,
            bool isListed,
            bool isLeased,
            uint256 currentLeaseId
        )
    {
        LandParcel storage land = lands[landId];
        return (
            land.id,
            land.owner,
            land.location,
            land.sizeInfo,
            land.description,
            land.monthlyRent,
            land.securityDeposit,
            land.isListed,
            land.isLeased,
            land.currentLeaseId
        );
    }

    function getLease(uint256 leaseId)
        external
        view
        returns (
            uint256 id,
            uint256 landId,
            address owner,
            address tenant,
            uint256 monthlyRent,
            uint256 securityDeposit,
            uint256 startTimestamp,
            uint256 durationMonths,
            uint256 paidMonths,
            LeaseStatus status
        )
    {
        Lease storage lease = leases[leaseId];
        return (
            lease.id,
            lease.landId,
            lease.owner,
            lease.tenant,
            lease.monthlyRent,
            lease.securityDeposit,
            lease.startTimestamp,
            lease.durationMonths,
            lease.paidMonths,
            lease.status
        );
    }

    function getAllActiveLeases()
        external
        view
        returns (Lease[] memory)
    {
        uint256 count = 0;
        for (uint256 i = 1; i < nextLeaseId; i++) {
            if (leases[i].status == LeaseStatus.Active) {
                count++;
            }
        }

        Lease[] memory result = new Lease[](count);
        uint256 idx = 0;
        for (uint256 i = 1; i < nextLeaseId; i++) {
            if (leases[i].status == LeaseStatus.Active) {
                result[idx] = leases[i];
                idx++;
            }
        }

        return result;
    }
}


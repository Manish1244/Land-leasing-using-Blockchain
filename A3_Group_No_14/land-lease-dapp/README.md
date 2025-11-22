2023A1PS0854H, f20230854@hyderabad.bits-pilani.ac.in,Rishith Reddy
2023A4PS0562H, f20230562@hyderabad.bits-pilani.ac.in, Sai Jaswanth 
2024H1030160H, h20240160@hyderabad.bits-pilani.ac.in, Sanjana
2024H1030045H, h20240045@hyderabad.bits-pilani.ac.in, Manish

Blockchain-Based Land Rental & Leasing DApp

This project implements a decentralized Land Rental & Leasing Marketplace using Ethereum smart contracts.

1.Land registration by owner  
2.Land listing with rent and security deposit  
3.Tenant lease initiation and rent payments  
4.Mutual early termination with fair deposit handling  
5.Owner/Tenant balance withdrawal  
6.IPFS-based storage for land images and registration documents  

The DApp runs on a local Ganache blockchain, connects via MetaMask, and uses Ethers.js in the frontend.

1.Project Overview

Traditional land rental suffers from major issues:
Low transparency about lease terms and payments;Disputes over security deposits;Fake ownership documents or lack of verification;Manual, paper-based processes

This DApp addresses these using blockchain:
1.Smart contracts enforce the rules automatically
2.All transactions are recorded on-chain, creating a tamper-proof history
3.Security deposits and rent payments are held in the contract, ensuring fairness
4.IPFS is used to store land images and registration documents in a decentralized manner

2.Main Features

2.1 Land Management
Register Land: Owners register land parcels with location, size, and description.
Attach IPFS Media: Owners can add:
1.Land image IPFS CID
2.Registration document IPFS CID
3.List Land**: Owners list registered land with:
4.Monthly rent (in wei)
5.Security deposit (in wei)

2.2 Lease Management
Start Lease: Tenant pays security deposit + first month rent to create a lease
Pay Monthly Rent: Tenant pays for subsequent months on-chain
View Land & Lease Details: Read-only access for transparency

2.3 Mutual Early Termination
Request End Lease: Owner or tenant indicates they want to end the lease
Confirm End Lease: After both have requested, one party confirms to finalize:
If the tenant completed all months → full deposit to tenant
If partial completion → deposit split (e.g., 50–50 or other defined rule)
If no rent paid → deposit to owner (compensation)

2.4 IPFS Integration
Contract stores CIDs (hashes) of:
  Land image
  Registration document
  Frontend constructs IPFS URLs to display media.

3.Architecture

3.1 On-Chain (Solidity)
Main contract: `LandLease.sol`
Handles:
  Land registration + storage
  Lease creation + tracking
  Payment logic
  Mutual end logic
  Deposit splitting & balance accounting
  IPFS metadata association
  Public view/read functions

3.2 Off-Chain (Node / Ethers)
Deployment scripts (Node.js):
`scripts/deployLandLease.js`  
Loads compiled ABI + bytecode from Hardhat artifacts
Connects to Ganache using an RPC URL
Uses a Ganache account private key to deploy `LandLease`
Prints the deployed contract address

3.3 Frontend (HTML + JS)
`index.html`  
    Connecting MetaMask
    Registering and listing land
    Setting IPFS media
    Starting leases
    Paying rent
    Mutual termination
    Viewing active leases, land details, lease details
    Viewing & withdrawing balances

4.Tech Stack & Dependencies

4.1 Blockchain & Backend
Solidity (^0.8.x)
Hardhat - Compilation and artifacts generation
Ganache - Local Ethereum blockchain for development and testing

4.2 JavaScript & Tools
Node.js & NPM
Ethers.js v5
Used in Node (deployment scripts)
Used in browser (frontend) via CDN
MetaMask
Wallet and provider injected as `window.ethereum`

4.3 Frontend
HTML5
CSS / Tailwind CSS (via CDN)
Vanilla JavaScript (`app.js`)

4.4 Storage
IPFS
  CIDs generated using third-party tools like:
    web3.storage
    nft.storage
    Pinata
    IPFS Desktop

5.Running the Project

5.1 Start Ganache
1.Open Ganache GUI
2.Create a new Workspace / Quickstart
3.Note:
   RPC URL: `http://127.0.0.1:7545`
   Chain ID: `1337`
4.Copy the private key of the first account (will be used as Owner / deployer)

5.2 Deploy `LandLease` Contract
In a terminal:
node scripts/deployLandLease.js
Script will:
Connect to Ganache (`http://127.0.0.1:7545`)
Use the specified private key
Deploy `LandLease`
Print:
Deploying LandLease...
✅ LandLease deployed to: 0x...
Update `app.js`:
const LAND_LEASE_ADDRESS = "0x..."; // from deployment output

5.3 Configure MetaMask

1.Add Network:
Network Name: `Ganache Local`
RPC URL: `http://127.0.0.1:7545`
Chain ID: `1337`
Symbol: `ETH`

2.Import Accounts:
Account 1 → Owner (same private key used in deploy)
Account 2 → Tenant (another Ganache account)

5.4 Run Frontend
Use Live Server or any static server:
Then open the URL (e.g. `http://127.0.0.1:5500/index.html`) in Chrome

6.Usage Flow

1.Owner connects wallet and registers land
2.Owner sets IPFS CIDs for image & registration document
3.Owner lists land with rent and deposit
4.Tenant connects wallet, views land details, and starts lease (paying deposit + rent)
5.Tenant pays additional months via Pay Rent
6.Either:
Lease runs its full duration and is ended, or
Tenant and Owner use Mutual Early Termination (request + confirm)
7.Deposit is processed fairly by contract rules
8.Owner/Tenant withdraw their respective balances from the contract

7.Smart Contract

Typical fields:
`uint256 id`
`uint256 landId`
`address owner`
`address tenant`
`uint256 monthlyRent`
`uint256 securityDeposit`
`uint256 startTimestamp`
`uint256 durationMonths`
`uint256 paidMonths`
`LeaseStatus status`

`mapping(address => uint256) public ownerBalances;`
`mapping(address => uint256) public tenantBalances;`
`mapping(uint256 => mapping(address => bool)) public endRequested;`
`endRequested[leaseId][addr] = true` when address requested end
`mapping(uint256 => LandMedia)` for IPFS media if used:
`struct LandMedia { string imageCid; string docCid; }`

8.Frontend Function (app.js)

The frontend maps each UI action to a JS function that talks to the contract

`connectWallet()`
`ensureContractReady()`
`handleRegisterLand(event)`
`handleListLand(event)`
`handleSetLandMedia(event)`
`handleStartLease(event)`
`handlePayRent(event)`
`handleRequestEndLease(event)`
`handleConfirmEndLease(event)`
`handleViewLand(event)`
`handleViewLease(event)`
`handleShowAllActiveLeases()`
`refreshBalances()`
`handleWithdrawOwner()` 
`handleWithdrawTenant()`

9.IPFS Integration

1.Owner uploads:
Land image
Registration document to IPFS using an external site (web3.storage / Pinata / IPFS desktop)
2.Gets two CIDs (e.g. `Qm...`)
3.In the DApp, under Set Land Media
4.Contract stores those CIDs mapped to the landId
5.On viewing land, frontend displays links like:
https://ipfs.io/ipfs/<imageCid>
https://ipfs.io/ipfs/<docCid>


const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");

async function main() {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:7545");

  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "LandLease.sol",
    "LandLease.json"
  );
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  
  const contractAddress = "0x6AE84cE35414ea391899284888f9dC2891fC3A4d"; 
  const landLease = new ethers.Contract(contractAddress, artifact.abi, provider);

  console.log("Reading events for contract:", contractAddress);

  
  const fromBlock = 0;
  const toBlock = "latest";

  const leaseStartedFilter = landLease.filters.LeaseStarted();
  const rentPaidFilter = landLease.filters.RentPaid();
  const leaseEndedFilter = landLease.filters.LeaseEnded();
  const landRegisteredFilter = landLease.filters.LandRegistered();
  const landListedFilter = landLease.filters.LandListed();

  console.log("\n=== LandRegistered events ===");
  const landRegisteredEvents = await landLease.queryFilter(
    landRegisteredFilter,
    fromBlock,
    toBlock
  );
  for (const ev of landRegisteredEvents) {
    console.log(
      `LandRegistered -> landId=${ev.args.landId.toString()}, owner=${ev.args.owner}, tx=${ev.transactionHash}`
    );
  }

  console.log("\n=== LandListed events ===");
  const landListedEvents = await landLease.queryFilter(
    landListedFilter,
    fromBlock,
    toBlock
  );
  for (const ev of landListedEvents) {
    console.log(
      `LandListed -> landId=${ev.args.landId.toString()}, rent=${ev.args.monthlyRent.toString()} wei, deposit=${ev.args.securityDeposit.toString()} wei, tx=${ev.transactionHash}`
    );
  }

  console.log("\n=== LeaseStarted events ===");
  const leaseStartedEvents = await landLease.queryFilter(
    leaseStartedFilter,
    fromBlock,
    toBlock
  );
  for (const ev of leaseStartedEvents) {
    console.log(
      `LeaseStarted -> leaseId=${ev.args.leaseId.toString()}, landId=${ev.args.landId.toString()}, tenant=${ev.args.tenant}, tx=${ev.transactionHash}`
    );
  }

  console.log("\n=== RentPaid events ===");
  const rentPaidEvents = await landLease.queryFilter(
    rentPaidFilter,
    fromBlock,
    toBlock
  );
  for (const ev of rentPaidEvents) {
    console.log(
      `RentPaid -> leaseId=${ev.args.leaseId.toString()}, tenant=${ev.args.tenant}, amount=${ev.args.amount.toString()} wei, paidMonths=${ev.args.paidMonths.toString()}, tx=${ev.transactionHash}`
    );
  }

  console.log("\n=== LeaseEnded events ===");
  const leaseEndedEvents = await landLease.queryFilter(
    leaseEndedFilter,
    fromBlock,
    toBlock
  );
  for (const ev of leaseEndedEvents) {
    console.log(
      `LeaseEnded -> leaseId=${ev.args.leaseId.toString()}, landId=${ev.args.landId.toString()}, owner=${ev.args.owner}, tenant=${ev.args.tenant}, tx=${ev.transactionHash}`
    );
  }

  console.log("\n✅ Done.");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

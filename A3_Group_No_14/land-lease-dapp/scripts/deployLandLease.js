const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");

async function main() {
  
  const provider = new ethers.JsonRpcProvider("HTTP://127.0.0.1:7545");

  
  const privateKey = "0x1c7209e11aefcbd7beee616775e4ec51715b889a54f1dab9256aece5551a5c0d"; // <-- change this
  const wallet = new ethers.Wallet(privateKey, provider);

  
  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "LandLease.sol",
    "LandLease.json"
  );
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  
  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    wallet
  );

  console.log("Deploying LandLease...");
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ LandLease deployed to:", address);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");

async function main() {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:7545");

  const privateKey = "0x1c7209e11aefcbd7beee616775e4ec51715b889a54f1dab9256aece5551a5c0d"; // <-- replace this
  const wallet = new ethers.Wallet(privateKey, provider);

  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "Sample.sol",
    "Sample.json"
  );

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    wallet
  );

  console.log("Deploying Sample...");
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  console.log("✅ Sample deployed to:", await contract.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

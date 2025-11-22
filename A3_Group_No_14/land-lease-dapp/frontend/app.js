const connectButton = document.getElementById("connectButton");
const walletAddressElement = document.getElementById("walletAddress");
const registerLandForm = document.getElementById("registerLandForm");
const landLocationInput = document.getElementById("landLocation");
const landSizeInput = document.getElementById("landSize");
const landDescriptionInput = document.getElementById("landDescription");
const registerStatus = document.getElementById("registerStatus");
const listLandForm = document.getElementById("listLandForm");
const listLandIdInput = document.getElementById("listLandId");
const monthlyRentInput = document.getElementById("monthlyRent");
const securityDepositInput = document.getElementById("securityDeposit");
const listStatus = document.getElementById("listStatus");
const setLandMediaForm = document.getElementById("setLandMediaForm");
const setMediaLandIdInput = document.getElementById("setMediaLandId");
const setMediaImageCidInput = document.getElementById("setMediaImageCid");
const setMediaDocCidInput = document.getElementById("setMediaDocCid");
const setMediaStatus = document.getElementById("setMediaStatus");
const startLeaseForm = document.getElementById("startLeaseForm");
const startLeaseLandIdInput = document.getElementById("startLeaseLandId");
const leaseDurationInput = document.getElementById("leaseDuration");
const startMonthlyRentInput = document.getElementById("startMonthlyRent");
const startSecurityDepositInput = document.getElementById("startSecurityDeposit");
const startLeaseStatus = document.getElementById("startLeaseStatus");
const payRentForm = document.getElementById("payRentForm");
const payLeaseIdInput = document.getElementById("payLeaseId");
const payMonthlyRentAmountInput = document.getElementById("payMonthlyRentAmount");
const payRentStatus = document.getElementById("payRentStatus");
const requestEndLeaseForm = document.getElementById("requestEndLeaseForm");
const requestEndLeaseIdInput = document.getElementById("requestEndLeaseId");
const requestEndLeaseStatus = document.getElementById("requestEndLeaseStatus");
const confirmEndLeaseForm = document.getElementById("confirmEndLeaseForm");
const confirmEndLeaseIdInput = document.getElementById("confirmEndLeaseId");
const confirmEndLeaseStatus = document.getElementById("confirmEndLeaseStatus");
const showActiveLeasesButton = document.getElementById("showActiveLeasesButton");
const activeLeasesResult = document.getElementById("activeLeasesResult");
const viewLandForm = document.getElementById("viewLandForm");
const viewLandIdInput = document.getElementById("viewLandId");
const viewLandResult = document.getElementById("viewLandResult");
const viewLeaseForm = document.getElementById("viewLeaseForm");
const viewLeaseIdInput = document.getElementById("viewLeaseId");
const viewLeaseResult = document.getElementById("viewLeaseResult");
const moneyFlowExplanation = document.getElementById("moneyFlowExplanation");
const withdrawOwnerButton = document.getElementById("withdrawOwnerButton");
const withdrawTenantButton = document.getElementById("withdrawTenantButton");
const withdrawOwnerStatus = document.getElementById("withdrawOwnerStatus");
const withdrawTenantStatus = document.getElementById("withdrawTenantStatus");
const ownerBalanceDisplay = document.getElementById("ownerBalanceDisplay");
const tenantBalanceDisplay = document.getElementById("tenantBalanceDisplay");
const refreshBalancesButton = document.getElementById("refreshBalancesButton");

let provider;
let signer;
let landLeaseContract;

// UPDATE THIS TO YOUR NEW DEPLOYED CONTRACT ADDRESS
const LAND_LEASE_ADDRESS = "0x48201b1B0eE6584e01be10479678076b6b363166";

const LAND_LEASE_ABI = [

  {
    inputs: [
      { internalType: "string", name: "_location", type: "string" },
      { internalType: "string", name: "_sizeInfo", type: "string" },
      { internalType: "string", name: "_description", type: "string" },
    ],
    name: "registerLand",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  
  {
    inputs: [
      { internalType: "uint256", name: "landId", type: "uint256" },
      { internalType: "uint256", name: "_monthlyRent", type: "uint256" },
      { internalType: "uint256", name: "_securityDeposit", type: "uint256" },
    ],
    name: "listLandForLease",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  {
    inputs: [
      { internalType: "uint256", name: "landId", type: "uint256" },
      { internalType: "string", name: "_imageCid", type: "string" },
      { internalType: "string", name: "_docCid", type: "string" },
    ],
    name: "setLandMedia",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  
  {
    inputs: [{ internalType: "uint256", name: "landId", type: "uint256" }],
    name: "getLandMedia",
    outputs: [
      { internalType: "string", name: "imageCid", type: "string" },
      { internalType: "string", name: "docCid", type: "string" },
    ],
    stateMutability: "view",
    type: "function",
  },

  {
    inputs: [
      { internalType: "uint256", name: "landId", type: "uint256" },
      { internalType: "uint256", name: "_durationMonths", type: "uint256" },
    ],
    name: "startLease",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "payable",
    type: "function",
  },

  {
    inputs: [{ internalType: "uint256", name: "leaseId", type: "uint256" }],
    name: "payMonthlyRent",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  
  {
    inputs: [{ internalType: "uint256", name: "leaseId", type: "uint256" }],
    name: "endLease",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  
  {
    inputs: [{ internalType: "uint256", name: "leaseId", type: "uint256" }],
    name: "requestEndLease",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "leaseId", type: "uint256" }],
    name: "confirmEndLease",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  
  {
    inputs: [],
    name: "withdrawOwnerBalance",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "withdrawTenantBalance",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  
  {
    inputs: [{ internalType: "uint256", name: "landId", type: "uint256" }],
    name: "getLand",
    outputs: [
      { internalType: "uint256", name: "id", type: "uint256" },
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "string", name: "location", type: "string" },
      { internalType: "string", name: "sizeInfo", type: "string" },
      { internalType: "string", name: "description", type: "string" },
      { internalType: "uint256", name: "monthlyRent", type: "uint256" },
      { internalType: "uint256", name: "securityDeposit", type: "uint256" },
      { internalType: "bool", name: "isListed", type: "bool" },
      { internalType: "bool", name: "isLeased", type: "bool" },
      { internalType: "uint256", name: "currentLeaseId", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  
  {
    inputs: [{ internalType: "uint256", name: "leaseId", type: "uint256" }],
    name: "getLease",
    outputs: [
      { internalType: "uint256", name: "id", type: "uint256" },
      { internalType: "uint256", name: "landId", type: "uint256" },
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "tenant", type: "address" },
      { internalType: "uint256", name: "monthlyRent", type: "uint256" },
      { internalType: "uint256", name: "securityDeposit", type: "uint256" },
      { internalType: "uint256", name: "startTimestamp", type: "uint256" },
      { internalType: "uint256", name: "durationMonths", type: "uint256" },
      { internalType: "uint256", name: "paidMonths", type: "uint256" },
      { internalType: "uint8", name: "status", type: "uint8" },
    ],
    stateMutability: "view",
    type: "function",
  },
  
  {
    inputs: [],
    name: "getAllActiveLeases",
    outputs: [
      {
        components: [
          { internalType: "uint256", name: "id", type: "uint256" },
          { internalType: "uint256", name: "landId", type: "uint256" },
          { internalType: "address", name: "owner", type: "address" },
          { internalType: "address", name: "tenant", type: "address" },
          { internalType: "uint256", name: "monthlyRent", type: "uint256" },
          { internalType: "uint256", name: "securityDeposit", type: "uint256" },
          { internalType: "uint256", name: "startTimestamp", type: "uint256" },
          { internalType: "uint256", name: "durationMonths", type: "uint256" },
          { internalType: "uint256", name: "paidMonths", type: "uint256" },
          { internalType: "uint8", name: "status", type: "uint8" },
        ],
        internalType: "struct LandLease.Lease[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "ownerBalances",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "tenantBalances",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
];



function decodeLeaseStatus(statusNum) {
  const n = Number(statusNum);
  if (n === 1) return "Active";
  if (n === 2) return "Completed";
  if (n === 3) return "Cancelled";
  return "None";
}

async function connectWallet() {
  console.log("connectWallet() called");

  if (typeof window.ethereum === "undefined") {
    alert("MetaMask is not installed. Please install it first.");
    return;
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    const selectedAccount = accounts[0];
    walletAddressElement.textContent = `Connected: ${selectedAccount}`;
    console.log("Connected account:", selectedAccount);

    await refreshMyBalances();
  } catch (err) {
    console.error("Error connecting wallet:", err);
    alert("Failed to connect wallet (see console for details)");
  }
}

async function ensureContractReady() {
  console.log("ensureContractReady() called");

  if (typeof window.ethereum === "undefined") {
    alert("MetaMask is not installed. Please install it first.");
    throw new Error("No MetaMask");
  }

  const ethers = window.ethers;

  try {
    if (!provider) {
      console.log("Creating Web3Provider (v5)");
      provider = new ethers.providers.Web3Provider(window.ethereum);
    }

    if (!signer) {
      console.log("Getting signer");
      signer = provider.getSigner();
    }

    if (!landLeaseContract) {
      console.log("Creating LandLease contract instance");
      landLeaseContract = new ethers.Contract(
        LAND_LEASE_ADDRESS,
        LAND_LEASE_ABI,
        signer
      );
      console.log("LandLease contract ready at:", LAND_LEASE_ADDRESS);
    }
  } catch (err) {
    console.error("ensureContractReady failed:", err);
    alert("Error in ensureContractReady: " + (err.message || err));
    throw err;
  }
}


async function refreshMyBalances() {
  console.log("refreshMyBalances() called");
  const ethers = window.ethers;

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  try {
    const addr = await signer.getAddress();

    const ownerBalWei = await landLeaseContract.ownerBalances(addr);
    const tenantBalWei = await landLeaseContract.tenantBalances(addr);

    const ownerBalEth = ethers.utils.formatEther(ownerBalWei);
    const tenantBalEth = ethers.utils.formatEther(tenantBalWei);

    ownerBalanceDisplay.textContent =
      `${ownerBalWei.toString()} wei (${ownerBalEth} ETH)`;
    tenantBalanceDisplay.textContent =
      `${tenantBalWei.toString()} wei (${tenantBalEth} ETH)`;

    console.log("Balances for", addr, {
      ownerBal: ownerBalWei.toString(),
      tenantBal: tenantBalWei.toString(),
    });
  } catch (err) {
    console.error("Error refreshing balances:", err);
    ownerBalanceDisplay.textContent = "Error";
    tenantBalanceDisplay.textContent = "Error";
  }
}



async function handleRegisterLand(event) {
  event.preventDefault();
  console.log("handleRegisterLand() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const location = landLocationInput.value.trim();
  const sizeInfo = landSizeInput.value.trim();
  const description = landDescriptionInput.value.trim();

  if (!location || !sizeInfo || !description) {
    alert("Please fill all fields.");
    return;
  }

  try {
    registerStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.registerLand(
      location,
      sizeInfo,
      description
    );

    registerStatus.textContent = "Waiting for confirmation...";
    const receipt = await tx.wait();
    console.log("Tx receipt (registerLand):", receipt);

    registerStatus.textContent =
      "✅ Land registered successfully! Check Ganache for transaction.";

    landLocationInput.value = "";
    landSizeInput.value = "";
    landDescriptionInput.value = "";
  } catch (err) {
    console.error("Error registering land:", err);
    registerStatus.textContent =
      "❌ Error: " + (err.reason || err.message || "see console");
  }
}



async function handleListLand(event) {
  event.preventDefault();
  console.log("handleListLand() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const landId = Number(listLandIdInput.value);
  const monthlyRentStr = monthlyRentInput.value.trim();
  const securityDepositStr = securityDepositInput.value.trim() || "0";

  if (!landId || !monthlyRentStr) {
    alert("Please enter valid Land ID and Monthly Rent.");
    return;
  }

  try {
    listStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.listLandForLease(
      landId,
      monthlyRentStr,
      securityDepositStr
    );

    listStatus.textContent = "Waiting for confirmation...";
    const receipt = await tx.wait();
    console.log("Tx receipt (listLandForLease):", receipt);

    listStatus.textContent = "✅ Land listed successfully!";
  } catch (err) {
    console.error("Error listing land:", err);
    const reason =
      (err.data && err.data.message) ||
      err.reason ||
      err.message ||
      "see console";
    listStatus.textContent = "❌ Error: " + reason;
  }
}



async function handleSetLandMedia(event) {
  event.preventDefault();
  console.log("handleSetLandMedia() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const landId = Number(setMediaLandIdInput.value);
  const imageCid = setMediaImageCidInput.value.trim();
  const docCid = setMediaDocCidInput.value.trim();

  if (!landId) {
    setMediaStatus.textContent = "Please enter a valid Land ID.";
    return;
  }

  try {
    setMediaStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.setLandMedia(landId, imageCid, docCid);
    const receipt = await tx.wait();
    console.log("Tx receipt (setLandMedia):", receipt);

    setMediaStatus.textContent = "✅ Media saved for land!";
  } catch (err) {
    console.error("Error setting media:", err);
    setMediaStatus.textContent =
      "❌ Error: " + (err.reason || err.message || "see console");
  }
}


async function handleStartLease(event) {
  event.preventDefault();
  console.log("handleStartLease() fired");
  const ethers = window.ethers;

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const landId = Number(startLeaseLandIdInput.value);
  const durationMonths = Number(leaseDurationInput.value);
  const monthlyRentStr = startMonthlyRentInput.value.trim();
  const securityDepositStr = startSecurityDepositInput.value.trim() || "0";

  if (!landId || !durationMonths || !monthlyRentStr) {
    alert("Please fill all required fields.");
    return;
  }

  try {
    const rentBN = ethers.BigNumber.from(monthlyRentStr);
    const depositBN = ethers.BigNumber.from(securityDepositStr);
    const total = rentBN.add(depositBN);

    startLeaseStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.startLease(landId, durationMonths, {
      value: total.toString(),
    });

    startLeaseStatus.textContent = "Waiting for confirmation...";
    const receipt = await tx.wait();
    console.log("Tx receipt (startLease):", receipt);

    let leaseIdText = "";
    if (receipt.events) {
      for (const ev of receipt.events) {
        if (ev.event === "LeaseStarted") {
          const leaseIdBN = ev.args.leaseId || ev.args[0];
          leaseIdText = leaseIdBN.toString();
          break;
        }
      }
    }

    if (leaseIdText) {
      startLeaseStatus.textContent =
        "✅ Lease started successfully! Lease ID: " + leaseIdText;
    } else {
      startLeaseStatus.textContent =
        "✅ Lease started successfully! (check Ganache logs for Lease ID)";
    }

    await refreshMyBalances();
  } catch (err) {
    console.error("Error starting lease:", err);
    const reason =
      (err.data && err.data.message) ||
      err.reason ||
      err.message ||
      "see console";
    startLeaseStatus.textContent = "❌ Error: " + reason;
  }
}



async function handlePayRent(event) {
  event.preventDefault();
  console.log("handlePayRent() fired");
  const ethers = window.ethers;

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const leaseId = Number(payLeaseIdInput.value);
  const rentStr = payMonthlyRentAmountInput.value.trim();

  if (!leaseId || !rentStr) {
    alert("Please fill Lease ID and Monthly Rent.");
    return;
  }

  try {
    const valueBN = ethers.BigNumber.from(rentStr);

    payRentStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.payMonthlyRent(leaseId, {
      value: valueBN.toString(),
    });

    payRentStatus.textContent = "Waiting for confirmation...";
    const receipt = await tx.wait();
    console.log("Tx receipt (payMonthlyRent):", receipt);

    payRentStatus.textContent = "✅ Rent paid successfully!";
    await refreshMyBalances();
  } catch (err) {
    console.error("Error paying rent:", err);
    const reason =
      (err.data && err.data.message) ||
      err.reason ||
      err.message ||
      "see console";
    payRentStatus.textContent = "❌ Error: " + reason;
  }
}



async function handleRequestEndLease(event) {
  event.preventDefault();
  console.log("handleRequestEndLease() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const leaseId = Number(requestEndLeaseIdInput.value);
  if (!leaseId) {
    requestEndLeaseStatus.textContent = "Please enter a valid Lease ID.";
    return;
  }

  try {
    requestEndLeaseStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.requestEndLease(leaseId);
    const receipt = await tx.wait();
    console.log("Tx receipt (requestEndLease):", receipt);

    requestEndLeaseStatus.textContent =
      "✅ End-of-lease requested. Now the other party must confirm.";
  } catch (err) {
    console.error("Error requesting end lease:", err);
    const reason =
      (err.data && err.data.message) ||
      err.reason ||
      err.message ||
      "see console";
    requestEndLeaseStatus.textContent = "❌ Error: " + reason;
  }
}

async function handleConfirmEndLease(event) {
  event.preventDefault();
  console.log("handleConfirmEndLease() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const leaseId = Number(confirmEndLeaseIdInput.value);
  if (!leaseId) {
    confirmEndLeaseStatus.textContent = "Please enter a valid Lease ID.";
    return;
  }

  try {
    confirmEndLeaseStatus.textContent = "Sending transaction...";
    const tx = await landLeaseContract.confirmEndLease(leaseId);
    const receipt = await tx.wait();
    console.log("Tx receipt (confirmEndLease):", receipt);

    confirmEndLeaseStatus.textContent = "✅ Lease ended mutually.";
    await refreshMyBalances();
  } catch (err) {
    console.error("Error confirming end lease:", err);
    const reason =
      (err.data && err.data.message) ||
      err.reason ||
      err.message ||
      "see console";
    confirmEndLeaseStatus.textContent = "❌ Error: " + reason;
  }
}



async function handleShowAllActiveLeases() {
  console.log("handleShowAllActiveLeases() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  activeLeasesResult.textContent = "Loading active leases...";

  try {
    const leases = await landLeaseContract.getAllActiveLeases();

    if (!leases || leases.length === 0) {
      activeLeasesResult.textContent = "No active leases.";
      return;
    }

    const ethers = window.ethers;
    let html = "<ul>";

    for (const lease of leases) {
      const [
        id,
        landId,
        owner,
        tenant,
        monthlyRent,
        securityDeposit,
        startTimestamp,
        durationMonths,
        paidMonths,
        status,
      ] = lease;

      const rentEth = ethers.utils.formatEther(monthlyRent);
      const depEth = ethers.utils.formatEther(securityDeposit);
      const startDate = new Date(startTimestamp.toNumber() * 1000);

      html += `<li>
        <strong>Lease ID:</strong> ${id.toString()} |
        <strong>Land ID:</strong> ${landId.toString()} |
        <strong>Owner:</strong> ${owner} |
        <strong>Tenant:</strong> ${tenant}<br/>
        <strong>Monthly Rent:</strong> ${monthlyRent.toString()} wei (${rentEth} ETH) |
        <strong>Deposit:</strong> ${securityDeposit.toString()} wei (${depEth} ETH)<br/>
        <strong>Start:</strong> ${startDate.toLocaleString()} |
        <strong>Duration:</strong> ${durationMonths.toString()} months |
        <strong>Paid Months:</strong> ${paidMonths.toString()} |
        <strong>Status:</strong> ${decodeLeaseStatus(status)}
      </li><br/>`;
    }

    html += "</ul>";
    activeLeasesResult.innerHTML = html;
  } catch (err) {
    console.error("Error loading active leases:", err);
    activeLeasesResult.textContent =
      "Error: " + (err.reason || err.message || "see console");
  }
}



async function handleViewLand(event) {
  event.preventDefault();
  console.log("handleViewLand() fired");
  const ethers = window.ethers;

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const landId = Number(viewLandIdInput.value);
  if (!landId) {
    viewLandResult.textContent = "Please enter a valid Land ID.";
    return;
  }

  try {
    const land = await landLeaseContract.getLand(landId);
    console.log("Land data:", land);

    const [
      id,
      owner,
      location,
      sizeInfo,
      description,
      monthlyRent,
      securityDeposit,
      isListed,
      isLeased,
      currentLeaseId,
    ] = land;

    const rentEth = ethers.utils.formatEther(monthlyRent);
    const depEth = ethers.utils.formatEther(securityDeposit);

    let html = `
      <strong>Land ID:</strong> ${id.toString()}<br/>
      <strong>Owner:</strong> ${owner}<br/>
      <strong>Location:</strong> ${location}<br/>
      <strong>Size:</strong> ${sizeInfo}<br/>
      <strong>Description:</strong> ${description}<br/>
      <strong>Monthly Rent:</strong> ${monthlyRent.toString()} wei (${rentEth} ETH)<br/>
      <strong>Security Deposit:</strong> ${securityDeposit.toString()} wei (${depEth} ETH)<br/>
      <strong>Is Listed:</strong> ${isListed ? "Yes" : "No"}<br/>
      <strong>Is Leased:</strong> ${isLeased ? "Yes" : "No"}<br/>
      <strong>Current Lease ID:</strong> ${currentLeaseId.toString()}<br/>
    `;

    
    try {
      const [imageCid, docCid] = await landLeaseContract.getLandMedia(landId);

      html += `<br/><strong>Media & Documents:</strong><br/>`;

      if (imageCid && imageCid !== "") {
        const imageUrl = `https://ipfs.io/ipfs/${imageCid}`;
        html += `
          Main Image:<br/>
          <img src="${imageUrl}" alt="Land Image"
               style="max-width:300px; border:1px solid #ccc;"/><br/><br/>
        `;
      } else {
        html += `No image attached by owner.<br/><br/>`;
      }

      if (docCid && docCid !== "") {
        const docUrl = `https://ipfs.io/ipfs/${docCid}`;
        html += `
          Registration Document:
          <a href="${docUrl}" target="_blank">View Document on IPFS</a><br/>
        `;
      } else {
        html += `No registration document attached by owner.<br/>`;
      }
    } catch (mediaErr) {
      console.error("Error loading media for land:", mediaErr);
      html += `<br/><em>Could not load media information (see console).</em>`;
    }

    viewLandResult.innerHTML = html;
  } catch (err) {
    console.error("Error viewing land:", err);
    viewLandResult.textContent =
      "Error: " + (err.reason || err.message || "see console");
  }
}



async function handleViewLease(event) {
  event.preventDefault();
  console.log("handleViewLease() fired");
  const ethers = window.ethers;

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  const leaseId = Number(viewLeaseIdInput.value);
  if (!leaseId) {
    viewLeaseResult.textContent = "Please enter a valid Lease ID.";
    if (moneyFlowExplanation) moneyFlowExplanation.textContent = "";
    return;
  }

  try {
    const lease = await landLeaseContract.getLease(leaseId);
    console.log("Lease data:", lease);

    const [
      id,
      landId,
      owner,
      tenant,
      monthlyRent,
      securityDeposit,
      startTimestamp,
      durationMonths,
      paidMonths,
      status,
    ] = lease;

    const rentEth = ethers.utils.formatEther(monthlyRent);
    const depEth = ethers.utils.formatEther(securityDeposit);
    const startDate = new Date(startTimestamp.toNumber() * 1000);

    viewLeaseResult.innerHTML = `
      <strong>Lease ID:</strong> ${id.toString()}<br/>
      <strong>Land ID:</strong> ${landId.toString()}<br/>
      <strong>Owner:</strong> ${owner}<br/>
      <strong>Tenant:</strong> ${tenant}<br/>
      <strong>Monthly Rent:</strong> ${monthlyRent.toString()} wei (${rentEth} ETH)<br/>
      <strong>Security Deposit (in lease struct):</strong> ${securityDeposit.toString()} wei (${depEth} ETH)<br/>
      <strong>Start Timestamp:</strong> ${startTimestamp.toString()} (${startDate.toLocaleString()})<br/>
      <strong>Duration (months):</strong> ${durationMonths.toString()}<br/>
      <strong>Paid Months:</strong> ${paidMonths.toString()}<br/>
      <strong>Status:</strong> ${decodeLeaseStatus(status)}
    `;

    if (!moneyFlowExplanation) return;

    const currentAddr = await signer.getAddress();
    const isOwner = currentAddr.toLowerCase() === owner.toLowerCase();
    const isTenant = currentAddr.toLowerCase() === tenant.toLowerCase();
    const statusText = decodeLeaseStatus(status);

    let roleText = "You are viewing this lease.";
    if (isOwner) roleText = "You are the OWNER in this lease.";
    else if (isTenant) roleText = "You are the TENANT in this lease.";

    const totalRentWei = monthlyRent.mul(paidMonths);
    const totalRentEth = ethers.utils.formatEther(totalRentWei);

    const depositLockedWei = securityDeposit;
    const depositLockedEth = ethers.utils.formatEther(depositLockedWei);

    let depositLine;
    if (statusText === "Active") {
      depositLine = `
        Deposit currently locked in contract for this lease:
        ${depositLockedWei.toString()} wei (${depositLockedEth} ETH).
      `;
    } else {
      depositLine = `
        Deposit for this lease has already been settled (split/refunded).
        Remaining deposit recorded in this lease struct:
        ${depositLockedWei.toString()} wei (${depositLockedEth} ETH).
      `;
    }

    const ownerBalWei = await landLeaseContract.ownerBalances(owner);
    const tenantBalWei = await landLeaseContract.tenantBalances(tenant);
    const ownerBalEth = ethers.utils.formatEther(ownerBalWei);
    const tenantBalEth = ethers.utils.formatEther(tenantBalWei);

    moneyFlowExplanation.innerHTML = `
      <strong>Money Flow Explanation</strong><br/><br/>
      ${roleText}<br/><br/>
      <strong>Total rent for this lease paid so far:</strong><br/>
      ${totalRentWei.toString()} wei (${totalRentEth} ETH)<br/><br/>
      <strong>Deposit status:</strong><br/>
      ${depositLine}<br/><br/>
      <strong>Withdrawable balances on contract (all leases):</strong><br/>
      • Owner <code>${owner}</code> can withdraw:
        ${ownerBalWei.toString()} wei (${ownerBalEth} ETH)<br/>
      • Tenant <code>${tenant}</code> can withdraw:
        ${tenantBalWei.toString()} wei (${tenantBalEth} ETH)<br/><br/>
      <em>Note:</em> Monthly rents are sent directly to the owner’s wallet
      when paid. Only the deposit (or penalties/refunds) are kept inside
      the contract and must be withdrawn using the Withdraw buttons.
    `;
  } catch (err) {
    console.error("Error viewing lease:", err);
    viewLeaseResult.textContent =
      "Error: " + (err.reason || err.message || "see console");
    if (moneyFlowExplanation) {
      moneyFlowExplanation.textContent =
        "Could not compute money flow details (see console).";
    }
  }
}


async function handleWithdrawOwner() {
  console.log("handleWithdrawOwner() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  try {
    withdrawOwnerStatus.textContent = "Sending withdraw transaction...";
    const tx = await landLeaseContract.withdrawOwnerBalance();
    const receipt = await tx.wait();
    console.log("Owner withdraw receipt:", receipt);

    withdrawOwnerStatus.textContent = "✅ Owner withdraw successful!";
    await refreshMyBalances();
  } catch (err) {
    console.error("Error withdrawing owner balance:", err);
    withdrawOwnerStatus.textContent =
      "❌ Error: " + (err.reason || err.message || "see console");
  }
}

async function handleWithdrawTenant() {
  console.log("handleWithdrawTenant() fired");

  try {
    await ensureContractReady();
  } catch {
    return;
  }

  try {
    withdrawTenantStatus.textContent = "Sending withdraw transaction...";
    const tx = await landLeaseContract.withdrawTenantBalance();
    const receipt = await tx.wait();
    console.log("Tenant withdraw receipt:", receipt);

    withdrawTenantStatus.textContent = "✅ Tenant withdraw successful!";
    await refreshMyBalances();
  } catch (err) {
    console.error("Error withdrawing tenant balance:", err);
    withdrawTenantStatus.textContent =
      "❌ Error: " + (err.reason || err.message || "see console");
  }
}

console.log("Adding event listeners");
connectButton.addEventListener("click", connectWallet);

registerLandForm.addEventListener("submit", handleRegisterLand);
listLandForm.addEventListener("submit", handleListLand);
setLandMediaForm.addEventListener("submit", handleSetLandMedia);

startLeaseForm.addEventListener("submit", handleStartLease);
payRentForm.addEventListener("submit", handlePayRent);

requestEndLeaseForm.addEventListener("submit", handleRequestEndLease);
confirmEndLeaseForm.addEventListener("submit", handleConfirmEndLease);

showActiveLeasesButton.addEventListener("click", handleShowAllActiveLeases);

viewLandForm.addEventListener("submit", handleViewLand);
viewLeaseForm.addEventListener("submit", handleViewLease);

withdrawOwnerButton.addEventListener("click", handleWithdrawOwner);
withdrawTenantButton.addEventListener("click", handleWithdrawTenant);
refreshBalancesButton.addEventListener("click", refreshMyBalances);

console.log("Event listeners added");
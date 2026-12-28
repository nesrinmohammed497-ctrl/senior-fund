// ====== PASTE YOUR DEPLOYED CONTRACT ADDRESS HERE ======
const CONTRACT_ADDRESS = "0x8035aC426c2769FB2D4059864dEe013B37a46711";

const ABI = [
  "function balance() view returns (uint256)",
  "function totalContributed() view returns (uint256)",
  "function totalSpent() view returns (uint256)",
  "function requiredApprovals() view returns (uint256)",
  "function isCommittee(address) view returns (bool)",
  "function getCommittee() view returns (address[])",
  "function getContributionCount() view returns (uint256)",
  "function getContribution(uint256) view returns (uint256 id, string contributor, uint256 amount, string paymentRef, uint256 timestamp, address recordedBy)",
  "function getRequestCount() view returns (uint256)",
  "function getRequest(uint256) view returns (uint256 id, string purpose, string payee, uint256 amount, address createdBy, uint256 approvals, bool executed, uint256 timestamp)",
  "function hasApproved(uint256, address) view returns (bool)",
  "function recordContribution(string contributor, uint256 amount, string paymentRef)",
  "function createRequest(string purpose, string payee, uint256 amount)",
  "function approve(uint256 id)"
]; 

let provider, signer, contract, account, isMember = false;

const $ = (id) => document.getElementById(id);

// Safely put text on the page (prevents users injecting HTML)
function esc(value) {
  const div = document.createElement("div");
  div.textContent = String(value);
  return div.innerHTML;
}

function setStatus(message, type) {
  const el = $("status");
  el.textContent = message;
  el.className = "status " + (type || "");
}

function readError(e) {
  return (
    (e && e.error && e.error.message) ||
    (e && e.data && e.data.message) ||
    (e && e.reason) ||
    (e && e.message) ||
    "Something went wrong"
  );
}

function shorten(addr) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

async function connect() {
  if (!window.ethereum) {
    setStatus("MetaMask not found. Install the MetaMask extension first.", "err");
    return;
  }
  if (CONTRACT_ADDRESS.startsWith("PASTE")) {
    setStatus("Open app.js and paste your deployed contract address first.", "err");
    return;
  }
  try {
    provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    account = await signer.getAddress();
    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

    $("account").textContent = shorten(account);
    $("connectBtn").textContent = "Connected";
    await loadAll();
    setStatus("Connected.", "ok");
  } catch (e) {
    setStatus(readError(e), "err");
  }
}

async function loadAll() {
  isMember = await contract.isCommittee(account);

  const badge = $("roleBadge");
  badge.classList.remove("hidden");
  badge.textContent = isMember ? "Committee member" : "Viewer";
  badge.classList.toggle("viewer", !isMember);
  $("committeeForms").classList.toggle("hidden", !isMember);

  const [bal, collected, spent, required] = await Promise.all([
    contract.balance(),
    contract.totalContributed(),
    contract.totalSpent(),
    contract.requiredApprovals()
  ]);
  $("balance").textContent = bal.toString() + " ETB";
  $("totalContributed").textContent = collected.toString() + " ETB";
  $("totalSpent").textContent = spent.toString() + " ETB";
  $("required").textContent = required.toString() + " of 5";

  await Promise.all([loadCommittee(), loadContributions(), loadRequests(required.toNumber())]);
}

async function loadCommittee() {
  const members = await contract.getCommittee();
  $("committeeList").innerHTML = members
    .map((m) => "<li>" + esc(m) + (m.toLowerCase() === account.toLowerCase() ? " (you)" : "") + "</li>")
    .join("");
}

async function loadContributions() {
  const count = (await contract.getContributionCount()).toNumber();
  const rows = [];
  for (let i = count - 1; i >= 0; i--) {
    const c = await contract.getContribution(i);
    const date = new Date(c.timestamp.toNumber() * 1000).toLocaleString();
    rows.push(
      "<tr><td>" + (i + 1) + "</td><td>" + esc(c.contributor) + "</td><td>" +
      esc(c.amount.toString()) + "</td><td>" + esc(c.paymentRef) + "</td><td>" + esc(date) + "</td></tr>"
    );
  }
  $("contributions").innerHTML = rows.length
    ? rows.join("")
    : '<tr><td colspan="5" class="muted">No contributions yet.</td></tr>';
}

async function loadRequests(required) {
  const count = (await contract.getRequestCount()).toNumber();
  const items = [];
  for (let i = count - 1; i >= 0; i--) {
    const r = await contract.getRequest(i);
    const approvals = r.approvals.toNumber();
    const alreadyApproved = await contract.hasApproved(i, account);
    const percent = Math.min(100, Math.round((approvals / required) * 100));
    const date = new Date(r.timestamp.toNumber() * 1000).toLocaleString();

    let action = "";
    if (!r.executed && isMember && !alreadyApproved) {
      action = '<button data-approve="' + i + '">Approve</button>';
    } else if (!r.executed && alreadyApproved) {
      action = '<span class="muted">You approved this</span>';
    }

    items.push(
      '<div class="request">' +
        '<div class="request-top">' +
          "<div><h4>" + esc(r.purpose) + "</h4>" +
          '<div class="muted">Paid to: ' + esc(r.payee) + " | " + esc(r.amount.toString()) + " ETB | " + esc(date) + "</div>" +
          '<div class="muted">Requested by ' + esc(shorten(r.createdBy)) + "</div></div>" +
          '<span class="tag ' + (r.executed ? "done" : "pending") + '">' +
            (r.executed ? "Approved and spent" : "Waiting for approvals") + "</span>" +
        "</div>" +
        '<div class="progress"><div style="width:' + percent + '%"></div></div>' +
        '<div class="muted">' + approvals + " of " + required + " approvals</div>" +
        '<div style="margin-top:8px">' + action + "</div>" +
      "</div>"
    );
  }
  $("requests").innerHTML = items.length ? items.join("") : '<p class="muted">No spending requests yet.</p>';
}

async function sendTx(label, txPromiseFn) {
  try {
    setStatus(label + ": confirm in MetaMask...", "info");
    const tx = await txPromiseFn();
    setStatus(label + ": waiting for the blockchain to confirm...", "info");
    await tx.wait();
    await loadAll();
    setStatus(label + ": done.", "ok");
    return true;
  } catch (e) {
    setStatus(readError(e), "err");
    return false;
  }
}

async function recordContribution() {
  const name = $("cName").value.trim();
  const amount = $("cAmount").value;
  const ref = $("cRef").value.trim();
  if (!name || !amount || Number(amount) <= 0) {
    setStatus("Enter a contributor name and an amount above zero.", "err");
    return;
  }
  const ok = await sendTx("Contribution", () => contract.recordContribution(name, amount, ref || "-"));
  if (ok) {
    $("cName").value = "";
    $("cAmount").value = "";
    $("cRef").value = "";
  }
}

async function createRequest() {
  const purpose = $("rPurpose").value.trim();
  const payee = $("rPayee").value.trim();
  const amount = $("rAmount").value;
  if (!purpose || !amount || Number(amount) <= 0) {
    setStatus("Enter a purpose and an amount above zero.", "err");
    return;
  }
  const ok = await sendTx("Request", () => contract.createRequest(purpose, payee || "-", amount));
  if (ok) {
    $("rPurpose").value = "";
    $("rPayee").value = "";
    $("rAmount").value = "";
  }
}

// Wire up the page
$("connectBtn").addEventListener("click", connect);
$("cBtn").addEventListener("click", recordContribution);
$("rBtn").addEventListener("click", createRequest);
$("requests").addEventListener("click", (event) => {
  const id = event.target.getAttribute("data-approve");
  if (id !== null) {
    sendTx("Approval", () => contract.approve(id));
  }
});

// Reload if the user switches MetaMask account (needed to demo 5 members)
if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => window.location.reload());
  window.ethereum.on("chainChanged", () => window.location.reload());
}
const connectBtn = document.getElementById("connectBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");

// Avalanche Fuji Testnet
const AVALANCHE_FUJI_CHAIN_ID = "0xa869";

let isConnected = false;
let currentAccount = null;

//shorten address aan
function shortenAddress(address) {
  if (!address) return "-";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatAvaxBalance(balanceWei) {
  const balance = parseInt(balanceWei, 16);
  console.log({ balance });
  return (balance / 1e18).toFixed(4);
}

async function connectWallet() {
  if (!window.ethereum) {
    alert("Core Wallet tidak terdeteksi. Silakan install Core Wallet.");
    return;
  }

  console.log("window.ethereum", window.ethereum);

  try {
    statusEl.textContent = "Connecting...";

    // Request wallet accounts
    const accounts = await ethereum.request({
      method: "eth_requestAccounts",
    });

    currentAccount = accounts[0];
    isConnected = true;

    addressEl.textContent = shortenAddress(currentAccount);
    connectBtn.textContent = "Disconnect Wallet";

    console.log({ address });

    // Get chainId
    const chainId = await ethereum.request({
      method: "eth_chainId",
    });

    console.log({ chainId });

    if (chainId === AVALANCHE_FUJI_CHAIN_ID) {
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";

      // Get AVAX balance
      const balanceWei = await ethereum.request({
        method: "eth_getBalance",
        params: [currentAccount, "latest"],
      });

      console.log({ balanceWei });

      balanceEl.textContent = formatAvaxBalance(balanceWei);
    } else {
      networkEl.textContent = "Wrong Network ❌";
      statusEl.textContent = "Switch to Fuji";
      statusEl.style.color = "#fbc531";
      balanceEl.textContent = "-";
    }
  } catch (error) {
    console.error(error);
    statusEl.textContent = "Connection Failed ❌";
  }
}

//wallet disconnect ui aan
function disconnectWallet() {
  isConnected = false;
  currentAccount = null;

  statusEl.textContent = "Not Connected";
  statusEl.style.color = "#ffffff";
  addressEl.textContent = "-";
  networkEl.textContent = "-";
  balanceEl.textContent = "-";

  connectBtn.textContent = "Connect Wallet";
}

//event listeners aan
connectBtn.addEventListener("click", () => {
  if (!isConnected) {
    connectWallet();
  } else {
    disconnectWallet();
  }
});

//account changed aan
if (window.ethereum) {
  ethereum.on("accountsChanged", (accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      currentAccount = accounts[0];
      addressEl.textContent = shortenAddress(currentAccount);
    }
  });

  //network changed aan
  ethereum.on("chainChanged", () => {
    window.location.reload();
  });
}
import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import abi from "./contract/Whitelist.abi.json";
import deployment from "./contract/deployment.json";

export const CONTRACT_ADDRESS = deployment.address;
export const CHAIN_ID = deployment.chainId; // 11155111 = Sepolia
export const CHAIN_HEX = "0x" + CHAIN_ID.toString(16);
export const EXPLORER = "https://sepolia.etherscan.io";

// Public read-only RPC so visitors without a wallet still see live numbers.
const READ_RPC_URL = import.meta.env.VITE_READ_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

export const isDeployed = Boolean(CONTRACT_ADDRESS);

export function readContract() {
  return new Contract(CONTRACT_ADDRESS, abi, new JsonRpcProvider(READ_RPC_URL, CHAIN_ID));
}

export async function readState(account) {
  const c = readContract();
  const [max, count, joined] = await Promise.all([
    c.maxWhitelistedAddresses(),
    c.numAddressesWhitelisted(),
    account ? c.whitelistedAddresses(account) : Promise.resolve(false),
  ]);
  return { max: Number(max), count: Number(count), joined };
}

export function hasWallet() {
  return typeof window !== "undefined" && Boolean(window.ethereum);
}

export async function connectWallet() {
  const [account] = await window.ethereum.request({ method: "eth_requestAccounts" });
  return account;
}

export async function currentChainId() {
  const hex = await window.ethereum.request({ method: "eth_chainId" });
  return parseInt(hex, 16);
}

export async function switchToSepolia() {
  await window.ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: CHAIN_HEX }],
  });
}

export async function joinWhitelist() {
  const signer = await new BrowserProvider(window.ethereum).getSigner();
  const c = new Contract(CONTRACT_ADDRESS, abi, signer);
  return c.addAddressToWhitelist(); // returns the pending transaction
}

// Turn wallet / contract errors into a sentence a person can act on.
export function friendlyError(err) {
  if (err?.code === "ACTION_REJECTED" || err?.code === 4001) return "You rejected the request in your wallet.";
  const reason = err?.reason || err?.info?.error?.message || err?.shortMessage || err?.message || "";
  if (reason.includes("already been whitelisted")) return "This wallet is already on the whitelist.";
  if (reason.includes("limit reached")) return "The whitelist is full.";
  if (reason.includes("insufficient funds")) return "Not enough Sepolia ETH for gas. Grab some from a faucet and try again.";
  return reason || "Something went wrong. Please try again.";
}

export const short = (addr) => (addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "");

import { useCallback, useEffect, useState } from "react";
import {
  CHAIN_ID,
  CONTRACT_ADDRESS,
  EXPLORER,
  connectWallet,
  currentChainId,
  friendlyError,
  hasWallet,
  isDeployed,
  joinWhitelist,
  readState,
  short,
  switchToSepolia,
} from "./chain.js";

const REPO_URL = "https://github.com/Koflerr/Whitelist-dApp";
const POLL_MS = 15000;

export default function App() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [state, setState] = useState(null); // { max, count, joined }
  const [loadError, setLoadError] = useState("");
  const [tx, setTx] = useState({ status: "idle", hash: null, message: "" });

  const refresh = useCallback(async () => {
    if (!isDeployed) return;
    try {
      setState(await readState(account));
      setLoadError("");
    } catch {
      setLoadError("Couldn't reach the Sepolia network. Retrying…");
    }
  }, [account]);

  // Live counter: poll so other people's sign-ups show up too.
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  // Keep account / network in sync with the wallet.
  useEffect(() => {
    if (!hasWallet()) return;
    const onAccounts = (accs) => setAccount(accs[0] || null);
    const onChain = (hex) => setChainId(parseInt(hex, 16));
    window.ethereum.request({ method: "eth_accounts" }).then(onAccounts).catch(() => {});
    currentChainId().then(setChainId).catch(() => {});
    window.ethereum.on?.("accountsChanged", onAccounts);
    window.ethereum.on?.("chainChanged", onChain);
    return () => {
      window.ethereum.removeListener?.("accountsChanged", onAccounts);
      window.ethereum.removeListener?.("chainChanged", onChain);
    };
  }, []);

  const onConnect = async () => {
    try {
      setAccount(await connectWallet());
      setChainId(await currentChainId());
    } catch (err) {
      setTx({ status: "error", hash: null, message: friendlyError(err) });
    }
  };

  const onSwitch = async () => {
    try {
      await switchToSepolia();
    } catch (err) {
      setTx({ status: "error", hash: null, message: friendlyError(err) });
    }
  };

  const onJoin = async () => {
    setTx({ status: "signing", hash: null, message: "Confirm the transaction in your wallet…" });
    try {
      const pending = await joinWhitelist();
      setTx({ status: "pending", hash: pending.hash, message: "Transaction sent. Waiting for confirmation…" });
      await pending.wait();
      setTx({ status: "done", hash: pending.hash, message: "You're on the whitelist! 🎉" });
      refresh();
    } catch (err) {
      setTx({ status: "error", hash: null, message: friendlyError(err) });
    }
  };

  const wrongNetwork = account && chainId !== null && chainId !== CHAIN_ID;
  const full = state && state.count >= state.max;
  const busy = tx.status === "signing" || tx.status === "pending";
  const pct = state && state.max > 0 ? Math.min(100, Math.round((state.count / state.max) * 100)) : 0;

  return (
    <main className="page">
      <section className="card">
        <header className="card-header">
          <span className="badge">Sepolia testnet</span>
          <h1>Whitelist dApp</h1>
          <p className="lede">
            Claim one of a limited number of spots on an on-chain whitelist. The cap and every sign-up are enforced by a
            Solidity smart contract, not a server.
          </p>
        </header>

        {!isDeployed ? (
          <p className="notice">The contract hasn't been deployed yet. Check back soon.</p>
        ) : (
          <>
            <div className="meter" aria-label="Whitelist spots claimed">
              <div className="meter-numbers">
                <span className="big">{state ? state.count : "–"}</span>
                <span className="of">/ {state ? state.max : "–"} spots claimed</span>
              </div>
              <div className="bar">
                <div className="fill" style={{ width: `${pct}%` }} />
              </div>
              {loadError && <p className="hint">{loadError}</p>}
            </div>

            <div className="actions">
              {!hasWallet() ? (
                <a className="btn" href="https://metamask.io/download/" target="_blank" rel="noreferrer">
                  Install MetaMask to join
                </a>
              ) : !account ? (
                <button className="btn" onClick={onConnect}>Connect wallet</button>
              ) : wrongNetwork ? (
                <button className="btn" onClick={onSwitch}>Switch to Sepolia</button>
              ) : state?.joined ? (
                <p className="success">✅ {short(account)} is on the whitelist.</p>
              ) : full ? (
                <p className="notice">The whitelist is full. All {state.max} spots are taken.</p>
              ) : (
                <button className="btn" onClick={onJoin} disabled={busy || !state}>
                  {busy ? "Joining…" : "Join the whitelist"}
                </button>
              )}
              {account && <p className="hint">Connected as {short(account)}</p>}
            </div>

            {tx.message && (
              <p className={`status status-${tx.status}`} role="status">
                {tx.message}{" "}
                {tx.hash && (
                  <a href={`${EXPLORER}/tx/${tx.hash}`} target="_blank" rel="noreferrer">View on Etherscan ↗</a>
                )}
              </p>
            )}
          </>
        )}

        <footer className="card-footer">
          {isDeployed && (
            <a href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`} target="_blank" rel="noreferrer">
              Contract {short(CONTRACT_ADDRESS)} ↗
            </a>
          )}
          <a href={REPO_URL} target="_blank" rel="noreferrer">Source on GitHub ↗</a>
        </footer>
      </section>
      <p className="credit">Built with Solidity, Hardhat, React and ethers.js</p>
    </main>
  );
}

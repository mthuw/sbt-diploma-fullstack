import { useState } from "react";
import { api } from "../api.js";
import Alert from "../components/Alert.jsx";
import DiplomaCard from "../components/DiplomaCard.jsx";
import LoadingButton from "../components/LoadingButton.jsx";

export default function StudentDiplomas() {
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [diplomas, setDiplomas] = useState([]);
  const [error, setError] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    if (!walletAddress) {
      setError("Enter a student wallet address.");
      return;
    }

    setLoading(true);
    setDiplomas([]);
    setError("");

    try {
      const data = await api.getStudentDiplomas(walletAddress);
      setDiplomas(Array.isArray(data) ? data : data.diplomas || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function connectWallet() {
    setError("");

    if (!window.ethereum) {
      setError("MetaMask or another Ethereum wallet was not detected.");
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      if (accounts?.[0]) setWalletAddress(accounts[0]);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page">
      <div className="page-title">
        <p className="eyebrow">Student View</p>
        <h2>My Diploma SBTs</h2>
        <p>Students can connect or enter their wallet address to view their issued diploma tokens.</p>
      </div>

      <form className="form-card" onSubmit={handleSearch}>
        <label>Wallet Address<input value={walletAddress} onChange={(event) => setWalletAddress(event.target.value)} placeholder="0x..." /></label>

        <div className="button-row">
          <button type="button" className="secondary-button" onClick={connectWallet}>Connect Wallet</button>
          <LoadingButton className="primary-button" loading={loading}>Load Diplomas</LoadingButton>
        </div>
      </form>

      <Alert type="error" title="Could not load diplomas" message={error} />

      {diplomas.length === 0 && !loading && <div className="empty-state">No diplomas loaded yet. Enter a wallet address to search.</div>}

      <div className="card-list">
        {diplomas.map((diploma) => <DiplomaCard key={diploma.tokenId} diploma={diploma} />)}
      </div>
    </section>
  );
}

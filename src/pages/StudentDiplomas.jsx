import { useState } from "react";
import { api } from "../api.js";
import Alert from "../components/Alert.jsx";
import DiplomaCard from "../components/DiplomaCard.jsx";
import LoadingButton from "../components/LoadingButton.jsx";

export default function StudentDiplomas() {
  const [student_wallet_address, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [diplomas, setDiplomas] = useState([]);
  const [error, setError] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    if (!student_wallet_address) {
      setError("Enter a student wallet address.");
      return;
    }

    setLoading(true);
    setDiplomas([]);
    setError("");

    try {
      const data = await api.getStudentDiplomas(student_wallet_address);
      const rawDiplomas = Array.isArray(data) ? data : data.diplomas || [];
      
      // Translate MySQL snake_case to React camelCase
      const formattedDiplomas = rawDiplomas.map((dip) => ({
        ...dip,
        tokenId: dip.token_id,
        degreeName: dip.degree_name,
        studentName: `${dip.student_first_name} ${dip.student_last_name}`.trim(),
        issuer: dip.university_name,
        walletAddress: dip.student_wallet_address,
        metadataHash: dip.metadata_hash,
        
        graduationDate: dip.graduation_date ? new Date(dip.graduation_date).toLocaleDateString() : "N/A",
        issuedAt: dip.created_at ? new Date(dip.created_at).toLocaleDateString() : "N/A"
      }));

      setDiplomas(formattedDiplomas);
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
        <label>Wallet Address<input value={student_wallet_address} onChange={(event) => setWalletAddress(event.target.value)} placeholder="0x..." /></label>

        <div className="button-row">
          <button type="button" className="secondary-button" onClick={connectWallet}>Connect Wallet</button>
          <LoadingButton className="primary-button" loading={loading}>Load Diplomas</LoadingButton>
        </div>
      </form>
      
      {error && <Alert type="error" title="Could not load diplomas" message={error} />}

      {diplomas.length === 0 && !loading && <div className="empty-state">No diplomas loaded yet. Enter a wallet address to search.</div>}

      <div className="card-list">
        {diplomas.map((diploma) => <DiplomaCard key={diploma.tokenId} diploma={diploma} />)}
      </div>
    </section>
  );
}

import { useState } from "react";
import { api } from "../api.js";
import Alert from "../components/Alert.jsx";
import DiplomaCard from "../components/DiplomaCard.jsx";
import LoadingButton from "../components/LoadingButton.jsx";

export default function VerifyDiploma() {
  const [tokenId, setTokenId] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [diploma, setDiploma] = useState(null);
  const [error, setError] = useState("");

  async function handleVerify(event) {
    event.preventDefault();

    if (!tokenId && !walletAddress) {
      setError("Enter either a token ID or a wallet address.");
      return;
    }

    setLoading(true);
    setDiploma(null);
    setError("");

    try {
      const data = await api.verifyDiploma({ tokenId, walletAddress });
      setDiploma(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page">
      <div className="page-title">
        <p className="eyebrow">Employer Verifier</p>
        <h2>Verify Diploma</h2>
        <p>Employers can verify whether a diploma SBT is authentic, valid, and issued by the university.</p>
      </div>

      <form className="form-card" onSubmit={handleVerify}>
        <div className="form-grid">
          <label>Diploma Token ID<input value={tokenId} onChange={(event) => setTokenId(event.target.value)} placeholder="Example: 15" /></label>
          <label>Student Wallet Address<input value={walletAddress} onChange={(event) => setWalletAddress(event.target.value)} placeholder="0x..." /></label>
        </div>

        <LoadingButton className="primary-button" loading={loading}>Verify Diploma</LoadingButton>
      </form>

      <Alert type="error" title="Verification failed" message={error} />

      {diploma && (
        <>
          <div className={`verification-banner ${diploma.valid && !diploma.revoked ? "valid" : "invalid"}`}>
            {diploma.valid && !diploma.revoked ? "This diploma is valid." : "This diploma is not valid."}
          </div>
          <DiplomaCard diploma={diploma} />
        </>
      )}
    </section>
  );
}

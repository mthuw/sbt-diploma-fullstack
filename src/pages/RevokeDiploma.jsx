import { useState } from "react";
import { api } from "../api.js";
import Alert from "../components/Alert.jsx";
import LoadingButton from "../components/LoadingButton.jsx";

export default function RevokeDiploma() {
  const [tokenId, setTokenId] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleRevoke(event) {
    event.preventDefault();

    if (!tokenId) {
      setError("Enter a diploma token ID.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const data = await api.revokeDiploma(tokenId, reason);
      setResult(data);
      setTokenId("");
      setReason("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page">
      <div className="page-title">
        <p className="eyebrow">University Portal</p>
        <h2>Revoke Diploma</h2>
        <p>Authorized university staff can mark an incorrectly issued diploma as revoked.</p>
      </div>

      <form className="form-card" onSubmit={handleRevoke}>
        <label>Diploma Token ID
          <input value={tokenId} onChange={(event) => setTokenId(event.target.value)} placeholder="Example: 15" required />
        </label>
        <label>Revocation Reason
          <textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain why this diploma should be revoked" rows={5} />
        </label>
        <LoadingButton className="danger-button" loading={loading}>Revoke Diploma</LoadingButton>
      </form>

      {/* Conditionally render the alert so it only shows when an error exists */}
      {error && <Alert type="error" title="Revocation failed" message={error} />}

      {result && (
        <div className="result-card warning">
          <h3>Diploma Revoked</h3>
          <p>{result.message || "The diploma has been marked as revoked."}</p>
        </div>
      )}
    </section>
  );
}
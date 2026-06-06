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
      
      const rawDiplomas = data.diplomas || [];

      if (rawDiplomas.length === 0) {
        throw new Error("No diploma found matching those details.");
      }

      const rawDip = rawDiplomas[0];
      const formattedDiploma = {
        ...rawDip,
        tokenId: rawDip.token_id,
        degreeName: rawDip.degree_name,
        studentName: `${rawDip.student_first_name} ${rawDip.student_last_name}`.trim(),
        issuer: rawDip.university_name,
        walletAddress: rawDip.student_wallet_address,
        metadataHash: rawDip.metadata_hash,
        graduationDate: rawDip.graduation_date ? new Date(rawDip.graduation_date).toLocaleDateString() : "N/A",
        issuedAt: rawDip.created_at ? new Date(rawDip.created_at).toLocaleDateString() : "N/A",
        
        // Ensure we pass exactly what the database says, defaulting to ACTIVE if missing
        status: rawDip.status || "ACTIVE",
      };

      setDiploma(formattedDiploma);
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
          <label>Diploma Token ID
            <input value={tokenId} onChange={(event) => setTokenId(event.target.value)} placeholder="Example: 15" />
          </label>
          <label>Student Wallet Address
            <input value={walletAddress} onChange={(event) => setWalletAddress(event.target.value)} placeholder="0x..." />
          </label>
        </div>

        <LoadingButton className="primary-button" loading={loading}>Verify Diploma</LoadingButton>
      </form>

      {error && <Alert type="error" title="Verification failed" message={error} />}

      {diploma && (
        <>
          {/* Check the actual string value of the status */}
          <div className={`verification-banner ${diploma.status !== "REVOKED" ? "valid" : "invalid"}`}>
            {diploma.status !== "REVOKED" ? "This diploma is valid." : "This diploma is not valid."}
          </div>
          <DiplomaCard diploma={diploma} />
        </>
      )}
    </section>
  );
}
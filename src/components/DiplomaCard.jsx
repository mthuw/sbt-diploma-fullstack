export default function DiplomaCard({ diploma }) {
  if (!diploma) return null;

  return (
    <div className="diploma-card">
      <div className="diploma-header">
        <div>
          <p className="eyebrow">Diploma Soulbound Token</p>
          <h3>{diploma.degreeName || "Unknown Degree"}</h3>
        </div>
        <span className={`status-badge ${diploma.status === "REVOKED" ? "revoked" : "valid"}`}>
          {diploma.status === "REVOKED" ? "Revoked" : "Valid"}
</span>
      </div>

      <div className="info-grid">
        <div><span>Token ID</span><strong>{diploma.tokenId || "N/A"}</strong></div>
        <div><span>Student</span><strong>{diploma.studentName || "Hidden / Not available"}</strong></div>
        <div><span>Major</span><strong>{diploma.major || "N/A"}</strong></div>
        <div><span>Graduation Date</span><strong>{diploma.graduationDate || "N/A"}</strong></div>
        <div><span>Issuer</span><strong>{diploma.issuer || "N/A"}</strong></div>
        <div><span>Issued At</span><strong>{diploma.issuedAt || "N/A"}</strong></div>
      </div>

      <div className="hash-box">
        <span>Wallet Address</span>
        <code>{diploma.walletAddress || "N/A"}</code>
      </div>

      <div className="hash-box">
        <span>Metadata Hash</span>
        <code>{diploma.metadataHash || "N/A"}</code>
      </div>
    </div>
  );
}

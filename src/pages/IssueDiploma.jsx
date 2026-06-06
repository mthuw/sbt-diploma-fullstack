import { useState } from "react";
import { api } from "../api.js";
import Alert from "../components/Alert.jsx";
import LoadingButton from "../components/LoadingButton.jsx";

const initialForm = {
  studentName: "",
  studentId: "",
  email: "",
  walletAddress: "",
  degreeName: "",
  major: "",
  graduationDate: "",
  universityName: ""
};

export default function IssueDiploma() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const data = await api.issueDiploma(form);
      setResult(data);
      setForm(initialForm);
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
        <h2>Issue Diploma SBT</h2>
        <p>Authorized university staff can mint a non-transferable diploma token to a student wallet.</p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>Student Name<input name="studentName" value={form.studentName} onChange={updateField} placeholder="Nguyen" required /></label>
          <label>Student ID<input name="studentId" value={form.studentId} onChange={updateField} placeholder="560085" required /></label>
          <label>Student Email<input name="email" type="email" value={form.email} onChange={updateField} placeholder="alice@example.edu" required /></label>
          <label>Student Wallet Address<input name="walletAddress" value={form.walletAddress} onChange={updateField} placeholder="0x..." required /></label>
          <label>Degree Name<input name="degreeName" value={form.degreeName} onChange={updateField} placeholder="Bachelor of Computer Science" required /></label>
          <label>Major<input name="major" value={form.major} onChange={updateField} placeholder="Cybersecurity" required /></label>
          <label>Graduation Date<input name="graduationDate" type="date" value={form.graduationDate} onChange={updateField} required /></label>
          <label>University Name<input name="universityName" value={form.universityName} onChange={updateField} placeholder="Messina University" required /></label>
        </div>

        <LoadingButton className="primary-button" loading={loading}>Mint Diploma SBT</LoadingButton>
      </form>

      {error && <Alert type="error" title="Issue failed" message={error} />}

      {result && (
        <div className="result-card success">
          <h3>Diploma SBT Minted</h3>
          <p>{result.message || "The diploma token was issued successfully."}</p>
          <div className="hash-box"><span>Token ID</span><code>{result.tokenId || "N/A"}</code></div>
          <div className="hash-box"><span>Transaction Hash</span><code>{result.transactionHash || "N/A"}</code></div>
        </div>
      )}
    </section>
  );
}

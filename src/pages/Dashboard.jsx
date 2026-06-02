import { useEffect, useState } from "react";
import { Award, CheckCircle, ShieldAlert, Users } from "lucide-react";
import { api } from "../api.js";

const fallbackStats = {
  issuedDiplomas: 0,
  activeDiplomas: 0,
  revokedDiplomas: 0,
  verifications: 0
};

export default function Dashboard() {
  const [stats, setStats] = useState(fallbackStats);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getStats()
      .then((data) => setStats({ ...fallbackStats, ...data }))
      .catch((err) => setError(err.message));
  }, []);

  const cards = [
    { label: "Issued Diplomas", value: stats.issuedDiplomas, icon: Award, description: "Total SBT diplomas minted" },
    { label: "Active Diplomas", value: stats.activeDiplomas, icon: CheckCircle, description: "Valid and non-revoked credentials" },
    { label: "Revoked Diplomas", value: stats.revokedDiplomas, icon: ShieldAlert, description: "Diplomas marked as invalid" },
    { label: "Verifications", value: stats.verifications, icon: Users, description: "Employer verification requests" }
  ];

  return (
    <section className="page">
      <div className="page-title">
        <p className="eyebrow">Overview</p>
        <h2>Dashboard</h2>
        <p>This dashboard summarizes the activity of the university diploma SBT system.</p>
      </div>

      {error && (
        <div className="alert alert-warning">
          <strong>Backend not connected</strong>
          <p>Showing default values because the frontend could not reach the API: {error}</p>
        </div>
      )}

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article className="stat-card" key={card.label}>
              <div className="stat-icon"><Icon size={22} /></div>
              <div>
                <p>{card.label}</p>
                <h3>{card.value}</h3>
                <span>{card.description}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

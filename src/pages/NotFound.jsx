import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="page">
      <div className="empty-state">
        <h2>Page not found</h2>
        <p>The page you are looking for does not exist.</p>
        <Link className="primary-button inline-link" to="/dashboard">Back to Dashboard</Link>
      </div>
    </section>
  );
}

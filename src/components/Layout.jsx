import { NavLink } from "react-router-dom";
import { Award, CheckCircle, GraduationCap, Home, ShieldAlert } from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/issue", label: "Issue Diploma", icon: Award },
  { to: "/verify", label: "Employer Verifier", icon: CheckCircle },
  { to: "/student", label: "Student View", icon: GraduationCap },
  { to: "/revoke", label: "Revoke", icon: ShieldAlert }
];

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">SBT</div>
          <div>
            <h1>System Security Project</h1>
            <p>University Credential System</p>
          </div>
        </div>

        <nav className="nav">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>University Diploma Soulbound Token System</h2>
            <p>Issue, manage, and verify non-transferable blockchain diplomas.</p>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

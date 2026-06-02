import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import IssueDiploma from "./pages/IssueDiploma.jsx";
import VerifyDiploma from "./pages/VerifyDiploma.jsx";
import StudentDiplomas from "./pages/StudentDiplomas.jsx";
import RevokeDiploma from "./pages/RevokeDiploma.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/issue" element={<IssueDiploma />} />
        <Route path="/verify" element={<VerifyDiploma />} />
        <Route path="/student" element={<StudentDiplomas />} />
        <Route path="/revoke" element={<RevokeDiploma />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

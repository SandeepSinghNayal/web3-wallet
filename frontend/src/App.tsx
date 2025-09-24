import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import OtpPage from "./pages/OtpPage";
import Dashboard from "./pages/Dashboard";
import { useUserStore } from "./store/useUserStore";

function App() {

  const isAuthticated = useUserStore((state) => state.isAuthenticated)

  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/otp" element={<OtpPage />} />
      <Route
        path="/dashboard"
        element={isAuthticated ? <Dashboard /> : <Navigate to="/" />}
      />
    </Routes>
  );
}

export default App;

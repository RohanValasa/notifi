import { useNavigate } from "react-router-dom";
import "../Home.css";

function Header() {
  const navigate = useNavigate();

  const handleExit = () => {
    // Try to close tab
    window.close();
    // Fallback
    setTimeout(() => {
      window.location.href = "about:blank";
    }, 100);
  };

  return (
    <div className="header">
      {/* Left side - Logo + Subtitle */}
      <div className="logo-group">
        <span
          className="logo"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          NOTIFI
        </span>
        <span className="subtitle">Academic Resource Platform</span>
      </div>

      {/* Right side - Action Buttons */}
      <div className="header-actions">
        <button className="exit-btn" onClick={handleExit}>Exit</button>
        <button className="login-btn" onClick={() => navigate("/signin")}>Log in</button>
        <button className="get-started-btn" onClick={() => navigate("/signup")}>Get Started</button>
      </div>
    </div>
  );
}

export default Header;
import { useState } from "react";
import axios from "axios";
import { API } from "../api";
import "../Home.css";
import { Link } from "react-router-dom";
import googleLogo from "../assets/googlelogo.png";
import studentImg from "../assets/3d_student_auth.png";

function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [uname, setUname] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleLogin = () => {
    alert("Coming soon !");
  };

  const handleAppleLogin = () => {
    alert("Apple login coming soon !");
  };

  const handleFacebookLogin = () => {
    alert("Facebook login coming soon !");
  };

  const handleLogin = async () => {
    try {
      const response = await axios.post(
        `${API}/api/auth/login`,
        {
          uname: uname,
          password: password,
        }
      );

      if (response.data !== "INVALID_CREDENTIALS") {
        localStorage.setItem("userType", "user");
        localStorage.setItem("username", response.data);
        window.location.href = "/dashboard";
      } else {
        alert("Invalid Credentials");
      }
    } catch (error) {
      alert("Login Failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="split-auth-layout">
        <div className="auth-box">
          <h2>Welcome Back!!</h2>

          <div className="input-group">
            <label className="input-label">Username</label>
            <div className="auth-input-wrapper">
              <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <input
                type="text"
                placeholder="Enter your username"
                className="auth-input"
                onChange={(e) => setUname(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="auth-input-wrapper">
              <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="auth-input"
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                type="button" 
                className="show-password-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                   <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                ) : (
                   <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                )}
              </button>
            </div>
          </div>

          <div style={{ textAlign: "right", marginTop: "-10px", marginBottom: "20px" }}>
            <Link to="#" style={{ fontSize: "12px", color: "#888", textDecoration: "none", fontWeight: "600" }}>Forgot Password?</Link>
          </div>

          <button className="auth-button" onClick={handleLogin}>
            Login
          </button>

          <div className="social-login-section">
            <div className="divider" style={{width: "100%"}}>
              <span>- or -</span>
            </div>
            <div className="social-buttons">
              <div className="social-circle-btn" onClick={handleGoogleLogin}>
                <img src={googleLogo} alt="Google" className="social-icon" />
              </div>
              <div className="social-circle-btn" onClick={handleFacebookLogin}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </div>
              <div className="social-circle-btn" onClick={handleAppleLogin}>
                 <svg viewBox="0 0 24 24" width="20" height="20" fill="#000000"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm2.083 4.887c.602-.733 1.006-1.758.895-2.784-.88.035-1.93.585-2.541 1.314-.544.636-1.025 1.688-.897 2.693.978.076 1.944-.492 2.543-1.223zm3.12 9.074c-.469 1.002-.976 1.996-1.9 2.016-.893.02-1.2-.533-2.228-.533-1.037 0-1.37.51-2.213.551-.884.041-1.49-.937-1.96-1.616-1.1-1.597-2.029-4.28-1.464-6.24.283-.984.877-1.722 1.603-2.13.784-.45 1.76-.364 2.214-.364.67 0 1.258.261 1.765.485.467.206.848.37 1.156.37.318 0 .762-.187 1.334-.44 1.127-.497 2.378-.456 3.036-.046-.226.17-.673.541-1.002 1.066-.467.747-.39 1.714.288 2.128-.84.97-1.16 2.146-.629 2.76z"/></svg>
              </div>
            </div>
            
            <p className="auth-link">
              Don't have an account? <Link to="/signup">Sign up</Link>
            </p>
          </div>
        </div>

        <div className="auth-illustration-side">
          <div className="illustration-arch">
             <img src={studentImg} alt="Student studying" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
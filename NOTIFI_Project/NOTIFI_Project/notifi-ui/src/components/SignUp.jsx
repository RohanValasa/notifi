import { useState } from "react";
import axios from "axios";
import { API } from "../api";
import "../Home.css";
import { Link } from "react-router-dom";
import googleLogo from "../assets/googlelogo.png";
import studentImg from "../assets/3d_student_auth.png";

function SignUp() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    branch: "",
    rollNo: "",
    batch: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showRulesPopup, setShowRulesPopup] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const password = form.password;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);

  const rules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*]/.test(password),
    noSpace: !/\s/.test(password),
    noRepeat: !/(.)\1\1\1/.test(password),
  };

  const strengthScore = Object.values(rules).filter(Boolean).length;

  const getStrength = () => {
    if (strengthScore <= 3) return "Weak";
    if (strengthScore <= 5) return "Fair";
    if (strengthScore <= 6) return "Strong";
    return "Very Strong";
  };

  const passwordsMatch = form.confirmPassword && form.password === form.confirmPassword;

  const isFormValid =
    Object.values(rules).every(Boolean) &&
    passwordsMatch &&
    emailValid &&
    form.username &&
    form.branch &&
    form.rollNo &&
    form.batch;

  const handleSignup = async () => {
    try {
      const response = await axios.post(
        `${API}/api/auth/signup`,
        {
          uname: form.username,
          email: form.email,
          branch: form.branch,
          rollNo: form.rollNo,
          batch: form.batch,
          password: form.password
        }
      );

      alert(response.data);
      if (response.data === "Successfully Signed Up") window.location.href = "/signin";
    } catch (error) {
      alert("Signup failed");
    }
  };

  const handleSocialLogin = () => { alert("Coming soon !"); };

  return (
    <div className="auth-container">
      <div className="split-auth-layout">
        
        {/* Mobile stacking issue resolved by putting illustration on the side */}
        <div className="auth-illustration-side" style={{ background: "#F9F9F9"}}>
          <div className="illustration-arch" style={{ background: "#E2EEF9" /* Soft blue alternative for signup */ }}>
             <img src={studentImg} alt="Student studying" />
          </div>
        </div>

        <div className="auth-box" style={{ padding: "40px" }}>
          <h2 style={{ marginBottom: "20px" }}>Create Account</h2>

          {/* Row 1: Username & Email */}
          <div className="form-row">
            <div className="input-group">
              <label className="input-label">Username</label>
              <div className="auth-input-wrapper">
                <input
                  name="username"
                  placeholder="Username"
                  className="auth-input"
                  onChange={handleChange}
                />
              </div>
            </div>
            
            <div className="input-group">
              <label className="input-label">Email</label>
              <div className="auth-input-wrapper">
                <input
                  name="email"
                  placeholder="Email"
                  className="auth-input"
                  onChange={handleChange}
                />
              </div>
              {!emailValid && form.email && (
                 <p className="helper-text invalid">Invalid email</p>
              )}
            </div>
          </div>

          {/* Row 2: Branch, Roll No */}
          <div className="form-row">
            <div className="input-group">
               <label className="input-label">Branch</label>
               <div className="auth-input-wrapper">
                  <input name="branch" placeholder="e.g. CSE" className="auth-input" onChange={handleChange} />
               </div>
            </div>
            <div className="input-group">
               <label className="input-label">Roll No</label>
               <div className="auth-input-wrapper">
                  <input name="rollNo" placeholder="Roll no" className="auth-input" onChange={handleChange} />
               </div>
            </div>
            <div className="input-group">
               <label className="input-label">Batch</label>
               <div className="auth-input-wrapper">
                  <input name="batch" placeholder="2023-27" className="auth-input" onChange={handleChange} />
               </div>
            </div>
          </div>

          {/* Row 3: Passwords */}
          <div className="form-row">
            <div className="input-group" style={{ position: "relative" }}>
              <label className="input-label" style={{ display: "flex", alignItems: "center" }}>
                Password
                <span className="info-icon" onMouseEnter={() => setShowRulesPopup(true)} onMouseLeave={() => setShowRulesPopup(false)} onClick={() => setShowRulesPopup(!showRulesPopup)}>i</span>
              </label>

              {showRulesPopup && (
                 <div className="rules-popup">
                    <ul className="password-rules">
                      <li className={rules.length ? "valid" : ""}>At least 8 characters</li>
                      <li className={rules.uppercase ? "valid" : ""}>One uppercase letter</li>
                      <li className={rules.lowercase ? "valid" : ""}>One lowercase letter</li>
                      <li className={rules.number ? "valid" : ""}>One number</li>
                      <li className={rules.special ? "valid" : ""}>One special character</li>
                      <li className={rules.noSpace ? "valid" : "invalid"}>No spaces allowed</li>
                    </ul>
                 </div>
              )}

              <div className="auth-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  className="auth-input"
                  onChange={handleChange}
                />
              </div>
            </div>
            
            <div className="input-group">
              <label className="input-label">Confirm Password</label>
              <div className="auth-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  className="auth-input"
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
             <div className="strength-display">
                Strength: <span>{getStrength()}</span>
             </div>
             {form.confirmPassword && (
                <p className={`strength-display ${passwordsMatch ? "valid" : "invalid"}`} style={{ fontSize: "12px", marginLeft: "0" }}>
                  {passwordsMatch ? "Passwords match ✓" : "Passwords do not match ✗"}
                </p>
             )}
          </div>

          <button
            className="auth-button"
            disabled={!isFormValid}
            onClick={handleSignup}
            style={{
              opacity: isFormValid ? 1 : 0.5,
              cursor: isFormValid ? "pointer" : "not-allowed",
              marginTop: "0"
            }}
          >
            Create Account
          </button>

          <div className="social-login-section" style={{ marginTop: "15px" }}>
            <div className="divider" style={{width: "100%"}}>
              <span>- or -</span>
            </div>
            <div className="social-buttons" style={{ marginTop: "10px" }}>
              <div className="social-circle-btn" onClick={handleSocialLogin}>
                <img src={googleLogo} alt="Google" className="social-icon" />
              </div>
              <div className="social-circle-btn" onClick={handleSocialLogin}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </div>
              <div className="social-circle-btn" onClick={handleSocialLogin}>
                 <svg viewBox="0 0 24 24" width="20" height="20" fill="#000000"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm2.083 4.887c.602-.733 1.006-1.758.895-2.784-.88.035-1.93.585-2.541 1.314-.544.636-1.025 1.688-.897 2.693.978.076 1.944-.492 2.543-1.223zm3.12 9.074c-.469 1.002-.976 1.996-1.9 2.016-.893.02-1.2-.533-2.228-.533-1.037 0-1.37.51-2.213.551-.884.041-1.49-.937-1.96-1.616-1.1-1.597-2.029-4.28-1.464-6.24.283-.984.877-1.722 1.603-2.13.784-.45 1.76-.364 2.214-.364.67 0 1.258.261 1.765.485.467.206.848.37 1.156.37.318 0 .762-.187 1.334-.44 1.127-.497 2.378-.456 3.036-.046-.226.17-.673.541-1.002 1.066-.467.747-.39 1.714.288 2.128-.84.97-1.16 2.146-.629 2.76z"/></svg>
              </div>
            </div>
            
            <p className="auth-link" style={{ marginTop: "15px" }}>
              Already have an account? <Link to="/signin">Login</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default SignUp;
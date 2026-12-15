import "../Home.css";
import { useNavigate } from "react-router-dom";

function FloatingBox() {

  const navigate = useNavigate();

  return (

    <div className="floating-box">

      <p style={{ fontWeight: "bold", marginBottom: "10px" }}>
        Use As
      </p>

      <button
        className="floating-btn"
        onClick={() => {

          localStorage.setItem("userType","anonymous");

          navigate("/dashboard");

        }}
      >
        Anonymous
      </button>

      <button
        className="floating-btn"
        onClick={() => navigate("/signin")}
      >
        Actual User
      </button>

    </div>
  );
}

export default FloatingBox;
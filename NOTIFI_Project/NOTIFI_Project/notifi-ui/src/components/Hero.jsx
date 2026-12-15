import { useNavigate } from "react-router-dom";
import "../Home.css";
import Carousel from "./Carousel";

function Hero() {
  const navigate = useNavigate();

  return (
    <div className="hero">
      <h1 className="hero-title">Grow through what you go through</h1>
      <p className="hero-tagline">
        A modern academic platform that focuses on helping students grow, learn, and thrive efficiently.
      </p>
      
      {/* Call to action to mimic Bloom's "Book Consultation" button */}
      <div style={{ marginBottom: "60px" }}>
        <button 
          className="get-started-btn" 
          style={{ background: "#FFFFFF", padding: "14px 30px", fontSize: "16px",boxShadow: "0 10px 30px rgba(0,0,0,0.05)"}}
          onClick={() => navigate("/dashboard")}
        >
          Explore Resources
        </button>
      </div>

      <Carousel />
    </div>
  );
}

export default Hero;
import "../Home.css";

function About() {
  return (
    <div className="about-section">
      <h2 className="about-title">About NOTIFI</h2>

      <p className="about-text">
        NOTIFI is a centralized academic resource sharing platform designed
        specifically for engineering students. It enables students to access,
        upload, and manage study materials such as notes, previous year
        question papers, and project resources in a structured environment.
      </p>

      <p className="about-text">
        The platform allows anonymous browsing while registered users can
        contribute content, rate materials, and track their contributions.
        Built using React, Spring Boot, and MongoDB, NOTIFI ensures secure,
        organized, and efficient academic collaboration.
      </p>

      <div className="about-features">
        <div className="feature-card">
          <h3>Organized Notes</h3>
          <p>Structured categorization by branch and subject.</p>
        </div>

        <div className="feature-card">
          <h3> Smart Search</h3>
          <p>Quickly find materials using keyword-based search.</p>
        </div>

        <div className="feature-card">
          <h3> Rating System</h3>
          <p>Quality-based ranking through user feedback.</p>
        </div>
      </div>
    </div>
  );
}

export default About;
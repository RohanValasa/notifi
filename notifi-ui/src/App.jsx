import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Footer from "./components/Footer";
import FloatingBox from "./components/FloatingBox";
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Dashboard from "./components/Dashboard";
import FileDetails from "./components/FileDetails";

function HomePage() {
  return (
    <>
      {/* FLOATING BACKGROUND */}
      <div className="bg-blobs">
        <div className="blob blob1"></div>
        <div className="blob blob2"></div>
        <div className="blob blob3"></div>
      </div>

      {/* CONTENT */}
      <Hero />
      <About />
      <Footer />
      <FloatingBox />
    </>
  );
}

function App() {
  const location = useLocation();

  const isHome = location.pathname === "/";

  return (
    <div className="app-container">
      {isHome && <Header />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/details/:id" element={<FileDetails />} />
      </Routes>
    </div>
  );
}

export default App;
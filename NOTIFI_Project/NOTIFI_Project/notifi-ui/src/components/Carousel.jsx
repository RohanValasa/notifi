import { useState, useEffect } from "react";
import "../Home.css";

import img1 from "../assets/img1.png";
import img2 from "../assets/img2.png";
import img3 from "../assets/img3.png";
import img4 from "../assets/img4.png";
import img5 from "../assets/img5.png";

const slides = [
  { image: img1, text: "Access High Quality Notes" },
  { image: img2, text: "Browse Previous Year Papers" },
  { image: img3, text: "Explore Innovative Projects" },
  { image: img4, text: "Search Smartly & Quickly" },
  { image: img5, text: "Collaborate With Peers" },
];

function Carousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) =>
        prev === slides.length - 1 ? 0 : prev + 1
      );
    }, 3000); // 3 seconds

    return () => clearInterval(interval);
  }, []);

  const prevSlide = () => {
    setCurrent(current === 0 ? slides.length - 1 : current - 1);
  };

  const nextSlide = () => {
    setCurrent(current === slides.length - 1 ? 0 : current + 1);
  };

  return (
    <div className="carousel-container">
      <button className="arrow left" onClick={prevSlide}>◀</button>

      <div
        className="slide-track"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div className="slide" key={index}>
            <img src={slide.image} alt="slide" />
            <div className="overlay-text">{slide.text}</div>
          </div>
        ))}
      </div>

      <button className="arrow right" onClick={nextSlide}>▶</button>
    </div>
  );
}

export default Carousel;
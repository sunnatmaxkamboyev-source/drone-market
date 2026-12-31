
import { Link } from "react-router-dom";
import "./HeroSection.css";

function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-container">

        {/* Chap taraf: matn va tugmalar */}
        <div className="hero-content">

          <span className="hero-badge">
            PREMIUM DRONES
          </span>

          <h1>
            Kelajakni
            <span> yuqoridan </span>
            kashf eting
          </h1>

          <p className="hero-description">
            Zamonaviy dronlar yordamida dunyoni
            yangi rakursda kashf eting. Professional
            sifat, ilg‘or texnologiya va ishonchli
            xizmat bir joyda.
          </p>

          <div className="hero-buttons">
            <Link to="/catalog" className="hero-primary-btn">
              Katalogni ko‘rish
              <span>→</span>
            </Link>

            <Link to="/catalog" className="hero-secondary-btn">
              Mahsulotlar
            </Link>
          </div>

          {/* Statistikalar */}
          <div className="hero-stats">

            <div className="hero-stat">
              <h3>50+</h3>
              <p>Mahsulotlar</p>
            </div>

            <div className="hero-stat">
              <h3>100%</h3>
              <p>Sifat kafolati</p>
            </div>

            <div className="hero-stat">
              <h3>24/7</h3>
              <p>Qo‘llab-quvvatlash</p>
            </div>

          </div>
        </div>

        {/* O‘ng taraf: lokal dron rasmi */}
        <div className="hero-visual">

          <div className="hero-image-glow"></div>

          <div className="hero-image-wrapper">
            <img
              src="/images/hero-drone.png"
              alt="Premium professional drone"
              className="hero-image"
            />
          </div>

          <div className="hero-floating-card">
            <span className="hero-card-icon">✦</span>

            <div>
              <strong>Premium Quality</strong>
              <p>Yuqori texnologiya</p>
            </div>
          </div>

          <div className="hero-image-label">
            <span></span>
            NEXT GENERATION
          </div>

        </div>

      </div>
    </section>
  );
}

export default HeroSection;

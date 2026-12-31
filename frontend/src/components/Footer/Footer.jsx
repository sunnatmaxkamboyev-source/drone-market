
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            DRONE<span>MARKET</span>
          </Link>

          <p>
            Zamonaviy dronlar va texnologik qurilmalar
            uchun ishonchli onlayn do‘kon.
          </p>

          <div className="footer-socials">
            <a href="#" aria-label="Instagram">◎</a>
            <a href="#" aria-label="Telegram">➤</a>
            <a href="#" aria-label="Facebook">f</a>
          </div>
        </div>

        <div className="footer-column">
          <h3>Navigatsiya</h3>
          <Link to="/">Bosh sahifa</Link>
          <Link to="/catalog">Katalog</Link>
          <a href="#">Biz haqimizda</a>
          <a href="#">Bog‘lanish</a>
        </div>

        <div className="footer-column">
          <h3>Kategoriyalar</h3>
          <a href="#">Professional dronlar</a>
          <a href="#">Kamera dronlar</a>
          <a href="#">Mini dronlar</a>
          <a href="#">Aksessuarlar</a>
        </div>

        <div className="footer-column">
          <h3>Aloqa</h3>

          <div className="footer-contact">
            <span>☎</span>
            <span>+998 90 000 00 00</span>
          </div>

          <div className="footer-contact">
            <span>✉</span>
            <span>info@dronemarket.uz</span>
          </div>

          <div className="footer-contact">
            <span>⌖</span>
            <span>Toshkent, O‘zbekiston</span>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Drone Market.
          Barcha huquqlar himoyalangan.
        </p>

        <p>Made for the future.</p>
      </div>
    </footer>
  );
}

export default Footer;

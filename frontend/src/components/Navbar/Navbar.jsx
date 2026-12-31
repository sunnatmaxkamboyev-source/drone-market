import { ShoppingCart, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useCart } from "../../context/CartContext";
import { useCustomer } from "../../context/CustomerContext";

import "./Navbar.css";

function Navbar() {
  const { totalItems } = useCart();
  const { customer } = useCustomer();

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          DRONE<span>MARKET</span>
        </Link>

        {/* Navigation */}
        <nav className="navbar-links">
          <Link to="/">Bosh sahifa</Link>
          <Link to="/catalog">Katalog</Link>
        </nav>

        {/* Actions */}
        <div className="navbar-actions">
          {/* Cart */}
          <Link to="/cart" className="navbar-cart">
            <div className="navbar-cart-icon">
              <ShoppingCart size={19} />

              {totalItems > 0 && (
                <span className="navbar-cart-badge">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </div>

            <span>Savat</span>
          </Link>

          {/* Customer Profile / Login */}
          {customer ? (
            <Link to="/profile" className="navbar-login">
              <UserRound size={18} />
              <span>{customer.fullName}</span>
            </Link>
          ) : (
            <Link to="/login" className="navbar-login">
              <UserRound size={18} />
              <span>Kirish</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
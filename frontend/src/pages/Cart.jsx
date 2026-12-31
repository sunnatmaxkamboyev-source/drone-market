import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";

import { useCart } from "../context/CartContext";

import "./Cart.css";

function Cart() {
  const {
    cartItems,
    totalItems,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const formatPrice = (price) =>
    new Intl.NumberFormat("uz-UZ").format(price);

  return (
    <main className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <div>
            <span className="cart-subtitle">SAVAT</span>
            <h1>Mahsulotlaringiz</h1>
            <p>Savatingizdagi mahsulotlarni boshqaring.</p>
          </div>

          <Link to="/catalog" className="cart-continue-link">
            <ArrowLeft size={18} />
            Xaridni davom ettirish
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={42} />
            </div>

            <h2>Savatingiz hozircha bo‘sh</h2>

            <p>
              Hali savatga hech qanday mahsulot qo‘shmagansiz.
            </p>

            <Link to="/catalog" className="cart-shop-button">
              <ShoppingCart size={18} />
              Katalogga o‘tish
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-products">
              <div className="cart-products-header">
                <h2>Savatdagi mahsulotlar</h2>

                <button
                  type="button"
                  onClick={clearCart}
                  className="cart-clear-button"
                >
                  <Trash2 size={16} />
                  Savatni tozalash
                </button>
              </div>

              {cartItems.map((item) => (
                <article className="cart-item" key={item._id}>
                  <div className="cart-item-image">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-item-info">
                    <span className="cart-item-category">
                      {item.category}
                    </span>

                    <h3>{item.name}</h3>

                    <strong className="cart-item-price">
                      {formatPrice(item.price)} so‘m
                    </strong>

                    <button
                      type="button"
                      className="cart-remove-button"
                      onClick={() => removeFromCart(item._id)}
                    >
                      <Trash2 size={15} />
                      Olib tashlash
                    </button>
                  </div>

                  <div className="cart-item-quantity">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item._id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      aria-label="Mahsulot sonini kamaytirish"
                    >
                      <Minus size={16} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item._id, item.quantity + 1)
                      }
                      aria-label="Mahsulot sonini oshirish"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <strong className="cart-item-total">
                    {formatPrice(item.price * item.quantity)} so‘m
                  </strong>
                </article>
              ))}
            </section>

            <aside className="cart-summary">
              <h2>Buyurtma xulosasi</h2>

              <div className="cart-summary-row">
                <span>Mahsulotlar soni</span>
                <strong>{totalItems} ta</strong>
              </div>

              <div className="cart-summary-row">
                <span>Mahsulotlar narxi</span>
                <strong>{formatPrice(totalPrice)} so‘m</strong>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">
                <span>Jami</span>
                <strong>{formatPrice(totalPrice)} so‘m</strong>
              </div>

              <Link
                to="/checkout"
                className="cart-checkout-button"
              >
                Buyurtma berish
              </Link>

              <p className="cart-checkout-note">
                Yetkazib berish shartlari buyurtma tasdiqlanganda
                kelishiladi.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;

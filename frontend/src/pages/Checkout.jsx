
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Phone,
  UserRound,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { createOrder } from "../api/orderApi";

import "./Checkout.css";

function Checkout() {
  const {
    cartItems,
    totalItems,
    totalPrice,
    clearCart,
  } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    comment: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const formatPrice = (price) =>
    new Intl.NumberFormat("uz-UZ").format(price);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const orderData = {
        ...formData,
        items: cartItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
      };

      const response = await createOrder(orderData);

      if (!response.success) {
        throw new Error(response.message || "Buyurtma yaratilmadi.");
      }

      setCompletedOrder(response.order);
      clearCart();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Buyurtma yuborishda xatolik yuz berdi."
      );
    } finally {
      setLoading(false);
    }
  };

  if (completedOrder) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <CheckCircle size={52} color="#16a34a" />
          <h2>Buyurtmangiz qabul qilindi!</h2>
          <p>
            Buyurtma raqami: {completedOrder._id}
          </p>
          <p>
            Jami: {formatPrice(completedOrder.totalPrice)} so‘m
          </p>
          <Link to="/">Bosh sahifaga qaytish</Link>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <ShoppingBag size={48} />
          <h2>Savatingiz bo‘sh</h2>
          <p>Buyurtma berish uchun avval mahsulot tanlang.</p>
          <Link to="/catalog">Katalogga qaytish</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={17} />
          Savatga qaytish
        </Link>

        <div className="checkout-heading">
          <span>BUYURTMANI RASMIYLASHTIRISH</span>
          <h1>Buyurtma berish</h1>
          <p>Yetkazib berish ma'lumotlarini kiriting.</p>
        </div>

        <div className="checkout-layout">
          <form
            className="checkout-form"
            onSubmit={handleSubmit}
          >
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <UserRound size={21} />
                <h2>Shaxsiy ma'lumotlar</h2>
              </div>

              <div className="checkout-field">
                <label htmlFor="fullName">To‘liq ism *</label>
                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Ism va familiyangiz"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  minLength={3}
                  maxLength={100}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="phone">Telefon raqam *</label>
                <div className="checkout-input-icon">
                  <Phone size={18} />
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    placeholder="+998 90 123 45 67"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    minLength={7}
                    maxLength={20}
                  />
                </div>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <MapPin size={21} />
                <h2>Yetkazib berish manzili</h2>
              </div>

              <div className="checkout-field">
                <label htmlFor="address">To‘liq manzil *</label>
                <textarea
                  id="address"
                  name="address"
                  placeholder="Viloyat, shahar, ko‘cha va uy raqami"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  minLength={10}
                  maxLength={500}
                  rows={4}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="comment">
                  Qo‘shimcha izoh (ixtiyoriy)
                </label>
                <textarea
                  id="comment"
                  name="comment"
                  placeholder="Buyurtma bo‘yicha qo‘shimcha ma'lumot..."
                  value={formData.comment}
                  onChange={handleChange}
                  maxLength={500}
                  rows={3}
                />
              </div>
            </section>

            {error && (
              <div className="checkout-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="checkout-submit-button"
              disabled={loading}
            >
              {loading ? "Buyurtma yuborilmoqda..." : "Buyurtmani tasdiqlash"}
            </button>

            <div className="checkout-security-note">
              <ShieldCheck size={18} />
              <span>Ma'lumotlaringiz xavfsiz saqlanadi.</span>
            </div>
          </form>

          <aside className="checkout-summary">
            <h2>Buyurtmangiz</h2>

            <div className="checkout-summary-products">
              {cartItems.map((item) => (
                <div
                  className="checkout-summary-product"
                  key={item._id}
                >
                  <div className="checkout-product-image">
                    <img src={item.image} alt={item.name} />
                    <span>{item.quantity}</span>
                  </div>

                  <div className="checkout-product-info">
                    <h3>{item.name}</h3>
                    <p>{formatPrice(item.price)} so‘m</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Mahsulotlar soni</span>
              <strong>{totalItems} ta</strong>
            </div>

            <div className="checkout-summary-row">
              <span>Mahsulotlar narxi</span>
              <strong>{formatPrice(totalPrice)} so‘m</strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-total">
              <span>Jami summa</span>
              <strong>{formatPrice(totalPrice)} so‘m</strong>
            </div>

            <p className="checkout-delivery-note">
              Yetkazib berish shartlari buyurtma tasdiqlanganda kelishiladi.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Checkout;

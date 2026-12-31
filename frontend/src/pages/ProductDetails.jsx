import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Truck,
  Headphones,
  ShoppingCart,
  Check,
} from "lucide-react";

import { getProductById } from "../api/productApi";
import { useCart } from "../context/CartContext";

import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("uz-UZ").format(price);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);

        const data = await getProductById(id);

        setProduct(data.product);
      } catch (error) {
        console.error("Product details error:", error);

        if (error.response?.status === 404) {
          setError("Bu mahsulot topilmadi.");
        } else if (error.response?.status === 400) {
          setError("Mahsulot ID formati noto‘g‘ri.");
        } else {
          setError("Mahsulotni yuklashda xatolik yuz berdi.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product);
    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2000);
  };

  if (loading) {
    return (
      <main className="product-details-page">
        <div className="product-not-found">
          <p>Mahsulot ma'lumotlari yuklanmoqda...</p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-details-page">
        <div className="product-not-found">
          <h1>Mahsulot topilmadi</h1>
          <p>{error || "Mahsulot ma'lumotlari mavjud emas."}</p>

          <Link to="/catalog" className="details-back-button">
            <ArrowLeft size={18} />
            Katalogga qaytish
          </Link>
        </div>
      </main>
    );
  }

  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100
        )
      : 0;

  return (
    <main className="product-details-page">
      <div className="product-details-container">
        <div className="details-breadcrumb">
          <Link to="/">Bosh sahifa</Link>
          <span>/</span>
          <Link to="/catalog">Katalog</Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <Link to="/catalog" className="details-back-link">
          <ArrowLeft size={17} />
          Katalogga qaytish
        </Link>

        <section className="product-details-layout">
          <div className="details-image-section">
            <div className="details-main-image">
              {product.badge && (
                <span className="details-product-badge">
                  {product.badge}
                </span>
              )}

              {discount > 0 && (
                <span className="details-discount-badge">
                  -{discount}%
                </span>
              )}

              <img src={product.image} alt={product.name} />
            </div>
          </div>

          <div className="details-info-section">
            <span className="details-category">{product.category}</span>

            <h1>{product.name}</h1>

            <div className="details-rating">
              <Star size={18} fill="currentColor" />
              <strong>{product.rating}</strong>
              <span>Mahsulot reytingi</span>
            </div>

            <div className="details-divider"></div>

            <div className="details-price-section">
              <span className="details-price-label">Mahsulot narxi</span>

              <strong className="details-current-price">
                {formatPrice(product.price)} so‘m
              </strong>

              {product.oldPrice && product.oldPrice > product.price && (
                <del className="details-old-price">
                  {formatPrice(product.oldPrice)} so‘m
                </del>
              )}
            </div>

            <div className="details-divider"></div>

            <div className="details-description">
              <h3>Mahsulot haqida</h3>

              <p>
                {product.name} — {product.category.toLowerCase()} toifasiga
                mansub mahsulot. Mahsulotning narxi va boshqa ma'lumotlari
                bazadan olindi.
              </p>
            </div>

            <div className="details-divider"></div>

            <div className="details-benefits">
              <div className="details-benefit">
                <ShieldCheck size={23} />
                <div>
                  <strong>Sifat nazorati</strong>
                  <span>Mahsulot ma'lumotlari</span>
                </div>
              </div>

              <div className="details-benefit">
                <Truck size={23} />
                <div>
                  <strong>Yetkazib berish</strong>
                  <span>Yetkazib berish shartlari kelishiladi</span>
                </div>
              </div>

              <div className="details-benefit">
                <Headphones size={23} />
                <div>
                  <strong>Yordam xizmati</strong>
                  <span>Mahsulot bo‘yicha maslahat</span>
                </div>
              </div>
            </div>

            <div className="details-actions">
              <button
                type="button"
                className="details-add-cart-button"
                onClick={handleAddToCart}
              >
                {added ? <Check size={19} /> : <ShoppingCart size={19} />}
                {added ? "Savatga qo‘shildi" : "Savatga qo‘shish"}
              </button>
            </div>

            <div className="details-product-id">
              Mahsulot ID: {product._id}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ProductDetails;

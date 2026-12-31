import { Link } from "react-router-dom";
import "./FeaturedProducts.css";

const products = [
  {
    id: 1,
    name: "DJI Mini 4 Pro",
    category: "Mini dron",
    price: "8 500 000",
    oldPrice: "9 000 000",
    badge: "TOP SOTUV",
    image: "/images/drone-1.png",
    rating: "4.9",
  },
  {
    id: 2,
    name: "DJI Air 3",
    category: "Professional dron",
    price: "14 200 000",
    oldPrice: null,
    badge: "YANGI",
    image: "/images/drone-2.png",
    rating: "4.8",
  },
  {
    id: 3,
    name: "DJI Mavic 3 Pro",
    category: "Kamera dron",
    price: "24 500 000",
    oldPrice: "26 000 000",
    badge: "CHEGIRMA",
    image: "/images/drone-3.png",
    rating: "5.0",
  },
  {
    id: 4,
    name: "DJI Avata 2",
    category: "FPV dron",
    price: "12 800 000",
    oldPrice: null,
    badge: null,
    image: "/images/drone-4.png",
    rating: "4.9",
  },
];

function FeaturedProducts() {
  return (
    <section className="featured-products">
      <div className="featured-container">

        <div className="featured-header">
          <div>
            <span className="featured-subtitle">
              BIZNING TANLOV
            </span>

            <h2>
              Mashhur <span>mahsulotlar</span>
            </h2>

            <p>
              Siz uchun tanlangan zamonaviy va sifatli dronlar.
            </p>
          </div>

          <Link to="/catalog" className="featured-all-link">
            Barcha mahsulotlar <span>→</span>
          </Link>
        </div>

        <div className="products-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>

              <div className="product-image-area">
                {product.badge && (
                  <span className="product-badge">
                    {product.badge}
                  </span>
                )}

                <span className="product-image-placeholder">
                  🚁
                </span>

                <img
                  src={product.image}
                  alt={product.name}
                  className="product-image"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>

              <div className="product-info">
                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <div className="product-rating">
                  <span>★</span>
                  {product.rating}
                </div>

                <div className="product-price-area">
                  <div>
                    <strong>{product.price} so‘m</strong>

                    {product.oldPrice && (
                      <del>{product.oldPrice} so‘m</del>
                    )}
                  </div>
                </div>

                <Link
                  to="/catalog"
                  className="product-detail-button"
                >
                  Batafsil ko‘rish <span>→</span>
                </Link>
              </div>

            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default FeaturedProducts;

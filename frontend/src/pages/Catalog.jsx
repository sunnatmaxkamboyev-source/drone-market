import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, Star } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { getProducts } from "../api/productApi";

import "./Catalog.css";

const categoryOptions = [
  { label: "Barcha mahsulotlar", value: "all", slug: "all" },
  { label: "Professional dronlar", value: "Professional dron", slug: "professional" },
  { label: "Kamera dronlar", value: "Kamera dron", slug: "camera" },
  { label: "Mini dronlar", value: "Mini dron", slug: "mini" },
  { label: "FPV dronlar", value: "FPV dron", slug: "fpv" },
];

function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const selectedSlug = searchParams.get("category") || "all";

  const selectedCategory =
    categoryOptions.find((item) => item.slug === selectedSlug)?.value || "all";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        setProducts(data.products);
      } catch (error) {
        console.error("Catalog products error:", error);
        setError("Mahsulotlarni yuklashda xatolik yuz berdi.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "all") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    if (search.trim()) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase().trim())
      );
    }

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, selectedCategory, search, sort]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("uz-UZ").format(price);
  };

  const handleCategoryChange = (slug) => {
    if (slug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <main className="catalog-page">
      <div className="catalog-container">

        <div className="catalog-heading">
          <div>
            <span className="catalog-subtitle">DRONE MARKET</span>

            <h1>
              Bizning <span>katalog</span>
            </h1>

            <p>
              O‘zingizga mos zamonaviy dronni tanlang.
            </p>
          </div>

          <div className="catalog-total">
            <strong>{filteredProducts.length}</strong>
            <span>ta mahsulot</span>
          </div>
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Dron nomini qidiring..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="catalog-sort">
            <SlidersHorizontal size={18} />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="default">Saralash</option>
              <option value="price-low">Arzonidan qimmatiga</option>
              <option value="price-high">Qimmatidan arzoniga</option>
              <option value="rating">Reyting bo‘yicha</option>
            </select>
          </div>
        </div>

        <div className="catalog-content">

          <aside className="catalog-sidebar">
            <h3>Kategoriyalar</h3>

            <div className="catalog-category-list">
              {categoryOptions.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  className={
                    selectedSlug === category.slug
                      ? "catalog-category active"
                      : "catalog-category"
                  }
                  onClick={() => handleCategoryChange(category.slug)}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </aside>

          <section className="catalog-products">

            {loading && (
              <div className="catalog-empty">
                <p>Mahsulotlar yuklanmoqda...</p>
              </div>
            )}

            {!loading && error && (
              <div className="catalog-empty">
                <h3>Xatolik yuz berdi</h3>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && filteredProducts.length === 0 && (
              <div className="catalog-empty">
                <h3>Mahsulot topilmadi</h3>
                <p>Qidiruv yoki kategoriya filtrini o‘zgartirib ko‘ring.</p>
              </div>
            )}

            {!loading && !error && filteredProducts.length > 0 && (
              <div className="catalog-grid">
                {filteredProducts.map((product) => (
                  <article
                    className="catalog-product-card"
                    key={product._id}
                  >
                    <div className="catalog-product-image">
                      {product.badge && (
                        <span className="catalog-product-badge">
                          {product.badge}
                        </span>
                      )}

                      <img
                        src={product.image}
                        alt={product.name}
                      />
                    </div>

                    <div className="catalog-product-info">
                      <span className="catalog-product-category">
                        {product.category}
                      </span>

                      <h3>{product.name}</h3>

                      <div className="catalog-product-rating">
                        <Star size={15} fill="currentColor" />
                        <span>{product.rating}</span>
                      </div>

                      <div className="catalog-product-price">
                        <strong>
                          {formatPrice(product.price)} so‘m
                        </strong>

                        {product.oldPrice && (
                          <del>
                            {formatPrice(product.oldPrice)} so‘m
                          </del>
                        )}
                      </div>

                      <Link
                        to={`/product/${product._id}`}
                        state={{ product }}
                        className="catalog-detail-button"
                      >
                        Batafsil ko‘rish
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

          </section>
        </div>
      </div>
    </main>
  );
}

export default Catalog;

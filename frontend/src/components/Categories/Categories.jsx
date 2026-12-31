import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Camera,
  Plane,
  Gamepad2,
  Settings,
  ArrowUpRight,
} from "lucide-react";

import { getCategories } from "../../api/categoryApi";

import "./Categories.css";

const iconMap = {
  briefcase: BriefcaseBusiness,
  camera: Camera,
  plane: Plane,
  gamepad: Gamepad2,
  settings: Settings,
};

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);

        const data = await getCategories();

        setCategories(data.categories);
      } catch (error) {
        console.error("Categories error:", error);

        setError("Kategoriyalarni yuklashda xatolik yuz berdi.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="categories-section">
      <div className="categories-container">

        <div className="categories-header">
          <div>
            <span className="categories-subtitle">
              KATEGORIYALAR
            </span>

            <h2>
              O‘zingizga mos <span>dronni tanlang</span>
            </h2>

            <p>
              Turli maqsadlar uchun yaratilgan
              texnologiyalarni bir joyda kashf eting.
            </p>
          </div>

          <Link to="/catalog" className="categories-all-link">
            Barcha mahsulotlar
            <ArrowUpRight size={18} />
          </Link>
        </div>

        {loading && (
          <div className="products-message">
            Kategoriyalar yuklanmoqda...
          </div>
        )}

        {!loading && error && (
          <div className="products-message products-error">
            {error}
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="products-message">
            Hozircha kategoriyalar mavjud emas.
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <div className="categories-grid">
            {categories.map((category) => {
              const Icon = iconMap[category.icon] || Settings;

              return (
                <Link
                  to={`/catalog?category=${category.slug}`}
                  className="category-card"
                  key={category._id}
                >
                  <div className="category-card-top">
                    <div className="category-icon">
                      <Icon size={27} strokeWidth={1.7} />
                    </div>

                    <div className="category-arrow">
                      <ArrowUpRight size={19} />
                    </div>
                  </div>

                  <div className="category-card-content">
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}

export default Categories;

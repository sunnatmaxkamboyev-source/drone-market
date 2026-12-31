import HeroSection from "../components/HeroSection/HeroSection";
import FeaturedProducts from "../components/FeaturedProducts/FeaturedProducts";
import Categories from "../components/Categories/Categories";

function Home() {
  return (
    <main>
      <HeroSection />
      <Categories />
      <FeaturedProducts />
    </main>
  );
}

export default Home;

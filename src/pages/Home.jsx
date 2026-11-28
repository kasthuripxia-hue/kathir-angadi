import React from 'react';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/home/HeroCarousel';
import CategorySection from '../components/home/CategorySection';
import SeedProductCard from '../components/products/SeedProductCard';
import { useStore } from '../context/StoreContext';

const Home = () => {
  const { dryFruitsProducts } = useStore();
  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-12">
      <HeroCarousel />
      <CategorySection />
      
      {/* Featured Dry Fruits Section - The 8 Main Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-kathir-green">
              100% Pure & Handpicked
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-kathir-black mt-1">
              Our Signature Dry Fruits
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              Select your preferred weight (100g, 200g, 250g) with guaranteed fresh packaging
            </p>
          </div>
          <Link
            to="/shop"
            className="text-kathir-green font-semibold text-sm hover:underline hidden sm:inline-flex items-center space-x-1"
          >
            <span>View All Products</span>
            <span>&rarr;</span>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {dryFruitsProducts.map((product) => (
            <SeedProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/shop"
            className="inline-block px-6 py-2.5 bg-kathir-green text-white rounded-xl text-sm font-medium hover:bg-green-800 transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;

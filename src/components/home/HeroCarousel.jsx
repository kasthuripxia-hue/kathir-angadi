import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import slide2 from '../../assets/slider-2.jpg';
import slide3 from '../../assets/slider-3.jpg';
import slide4 from '../../assets/slider-4.jpg';
import slide5 from '../../assets/slider-5.jpg';

const heroSlides = [
  {
    id: 1,
    image: slide2,
    tag: "100% PURE & NATURAL",
    title: "Handpicked Premium Dry Fruits",
    subtitle: "A rich assortment of almonds, cashews, figs, raisins, walnuts & dates",
    alt: "Kathir Angadi Assorted Dry Fruits"
  },
  {
    id: 2,
    image: slide3,
    tag: "FESTIVE PLATTERS & GIFTING",
    title: "Royal Dry Fruits Assortment",
    subtitle: "Perfect mix of taste, nutrition and tradition for your celebrations",
    alt: "Royal Dry Fruits Platter"
  },
  {
    id: 3,
    image: slide4,
    tag: "HEALTHY LIVING",
    title: "Wholesome Heart-Healthy Nuts",
    subtitle: "Crunchy almonds, whole cashews & rich walnuts",
    alt: "Heart Shaped Nuts Selection"
  },
  {
    id: 4,
    image: slide5,
    tag: "PREMIUM SELECTION",
    title: "Nature's Royal Goodness",
    subtitle: "Delicious, nutrient-dense dry fruits packed with care for daily vitality",
    alt: "Premium Dry Fruits with Peacock Feather"
  }
];

const HeroCarousel = () => {
  const { banners } = useStore();
  const activeSlides = banners && banners.length > 0 ? banners : heroSlides;
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev >= activeSlides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev <= 0 ? activeSlides.length - 1 : prev - 1));
  };

  const goToSlide = (index) => {
    setActiveSlide(index);
  };

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, activeSlide]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current - touchEndX.current > 50) {
      nextSlide(); // Swiped left
    }
    if (touchStartX.current - touchEndX.current < -50) {
      prevSlide(); // Swiped right
    }
    // Resume autoplay shortly after interaction
    setTimeout(() => setIsPaused(false), 2000);
  };

  const handleInteraction = (action) => {
    action();
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 3000);
  };

  return (
    <div className="w-full bg-kathir-cream">
      <div className="max-w-7xl mx-auto md:px-4 lg:px-8 md:py-4">
        <div
          className="relative w-full rounded-none md:rounded-2xl overflow-hidden shadow-sm group bg-white"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Slides Container */}
          <div
            className="flex transition-transform duration-700 ease-in-out h-[60vh] md:h-[60vh] lg:h-[70vh] max-h-[700px]"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {activeSlides.map((slide) => (
              <div key={slide.id} className="min-w-full h-full relative flex items-center bg-gray-900 overflow-hidden">
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover opacity-85 scale-100 transition-transform duration-700 ease-out"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                  }}
                />
                {/* Gradient Overlay for high-end readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex items-center">
                  <div className="max-w-xl px-6 md:px-12 lg:px-16 text-white space-y-3">
                    <span className="inline-block px-3 py-1 bg-kathir-gold text-white text-xs font-bold tracking-wider uppercase rounded-full shadow-sm">
                      {slide.tag}
                    </span>
                    <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight leading-tight text-white drop-shadow-md">
                      {slide.title}
                    </h2>
                    <p className="text-xs sm:text-sm md:text-lg text-gray-200 line-clamp-2 md:line-clamp-none max-w-md drop-shadow">
                      {slide.subtitle}
                    </p>
                    <div className="pt-2">
                      <a
                        href="/shop"
                        className="inline-block px-5 py-2.5 bg-kathir-green hover:bg-green-700 text-white font-medium text-sm md:text-base rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                      >
                        Explore Products &rarr;
                      </a>
                    </div>
                  </div>
                </div>
                <div className="hidden flex-col items-center justify-center text-center p-8 w-full h-full bg-gray-100 text-gray-500">
                  <p>Image missing: {slide.image}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Left Arrow */}
          <button
            onClick={() => handleInteraction(prevSlide)}
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-kathir-black p-2 md:p-3 rounded-full shadow-md opacity-70 md:opacity-0 group-hover:opacity-100 transition-opacity z-10 focus:outline-none"
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={() => handleInteraction(nextSlide)}
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-kathir-black p-2 md:p-3 rounded-full shadow-md opacity-70 md:opacity-0 group-hover:opacity-100 transition-opacity z-10 focus:outline-none"
            aria-label="Next slide"
          >
            <ChevronRight size={24} className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          {/* Pagination Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
            {activeSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => handleInteraction(() => goToSlide(index))}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 focus:outline-none shadow-sm ${activeSlide === index
                  ? 'bg-kathir-gold w-6'
                  : 'bg-white/70 hover:bg-white'
                  }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroCarousel;

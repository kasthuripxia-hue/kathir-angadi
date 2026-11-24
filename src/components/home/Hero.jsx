import React from 'react';
import slide2 from '../../assets/slider-2.jpg';

const Hero = () => {
  return (
    <div className="w-full bg-kathir-cream">
      <div className="max-w-7xl mx-auto md:px-4 lg:px-8 md:py-4">
        {/* Using local verified hero banner */}
        <div className="w-full relative rounded-none md:rounded-2xl overflow-hidden shadow-sm">
          <img 
            src={slide2} 
            alt="Kathir Angadi Hero Banner" 
            className="w-full h-[55vh] md:h-[65vh] object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div className="hidden w-full h-[60vh] bg-kathir-green items-center justify-center flex-col text-white p-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-center text-kathir-gold">Welcome to Kathir Angadi</h1>
            <p className="text-lg md:text-xl text-center max-w-2xl mb-8">Please add your hero banner image to src/assets/hero.jpg to see it here.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;

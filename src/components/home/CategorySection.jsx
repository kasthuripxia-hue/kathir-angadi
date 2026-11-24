import React from 'react';
import { Link } from 'react-router-dom';
import almondsImg from '../../assets/almonds.jpeg';
import cashewsImg from '../../assets/cashews.jpeg';
import pistasImg from '../../assets/pistas.jpeg';
import walnutImg from '../../assets/walnut.jpeg';
import blkRaisinsImg from '../../assets/blk raisins.jpeg';
import raisinsImg from '../../assets/raisins.jpeg';
import figsImg from '../../assets/figs.jpeg';
import datesImg from '../../assets/dates.jpeg';
import seedsImg from '../../assets/watermelon seeds.jpeg';

// Authentic category images
const categories = [
  { 
    id: 'combos', 
    name: 'Combos', 
    path: '/combos', 
    icon: '🎁', 
    image: '/images/combos/combo-5in1-energy-100g.jpg' 
  },
  { 
    id: 'seeds', 
    name: 'Seeds', 
    path: '/category/seeds', 
    icon: '🌱', 
    image: seedsImg 
  },
  { 
    id: 'almonds', 
    name: 'Almonds', 
    path: '/category/almonds', 
    icon: '🥜', 
    image: almondsImg 
  },
  { 
    id: 'cashews', 
    name: 'Cashews', 
    path: '/category/cashews', 
    icon: '🌰', 
    image: cashewsImg 
  },
  { 
    id: 'pistachios', 
    name: 'Pistachios', 
    path: '/category/pistachios', 
    icon: '🟢', 
    image: pistasImg 
  },
  { 
    id: 'walnuts', 
    name: 'Walnuts', 
    path: '/category/walnuts', 
    icon: '🧠', 
    image: walnutImg 
  },
  { 
    id: 'raisins', 
    name: 'Raisins', 
    path: '/category/raisins', 
    icon: '🍇', 
    image: raisinsImg 
  },
  { 
    id: 'black-raisins', 
    name: 'Black Raisins', 
    path: '/category/black-raisins', 
    icon: '🫐', 
    image: blkRaisinsImg 
  },
  { 
    id: 'figs', 
    name: 'Figs', 
    path: '/category/figs', 
    icon: '🍯', 
    image: figsImg 
  },
  { 
    id: 'dates', 
    name: 'Dates', 
    path: '/category/dates', 
    icon: '🌴', 
    image: datesImg 
  },
];

const CategorySection = () => {
  return (
    <div className="bg-white py-6 md:py-10 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl md:text-2xl font-bold text-center mb-6 text-kathir-black">
          Shop by Categories
        </h2>
        
        {/* Horizontal scrollable container for mobile, grid for desktop if needed */}
        <div className="flex overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 space-x-6 md:justify-center md:flex-wrap md:space-x-8 md:overflow-visible">
          {categories.map((category) => (
            <Link 
              key={category.id} 
              to={category.path}
              className="flex flex-col items-center flex-shrink-0 group md:mb-6"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-kathir-cream border-2 border-transparent group-hover:border-kathir-gold flex items-center justify-center shadow-sm group-hover:shadow-md transition-all duration-300 overflow-hidden relative">
                {category.image ? (
                  <img 
                    src={category.image} 
                    alt={category.name} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" 
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) e.target.nextSibling.style.display = 'block';
                    }}
                  />
                ) : null}
                <span className={category.image ? "hidden text-3xl md:text-4xl" : "text-3xl md:text-4xl"}>{category.icon}</span>
              </div>
              <span className="mt-2 text-xs md:text-sm font-medium text-kathir-black group-hover:text-kathir-green transition-colors text-center w-16 md:w-20 truncate">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategorySection;

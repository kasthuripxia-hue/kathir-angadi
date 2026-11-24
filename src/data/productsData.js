import { SEEDS_PRODUCTS } from './seedsData';
import almondsImg from '../assets/almonds.jpeg';
import cashewsImg from '../assets/cashews.jpeg';
import pistasImg from '../assets/pistas.jpeg';
import walnutImg from '../assets/walnut.jpeg';
import blkRaisinsImg from '../assets/blk raisins.jpeg';
import raisinsImg from '../assets/raisins.jpeg';
import figsImg from '../assets/figs.jpeg';
import datesImg from '../assets/dates.jpeg';

/**
 * Kathir Angadi - Master Product Catalog
 * Strictly maintains the 8 main dry-fruit products with exact specified INR pricing
 * for 100g, 200g, and 250g.
 * Seeds catalog and Combos remain separate.
 */

// The 8 Main Dry Fruit Products (No sub-varieties)
export const DRY_FRUITS_PRODUCTS = [
  {
    id: 'almond',
    name: 'Almond',
    category: 'almonds',
    image: almondsImg,
    weights: [
      { weight: '100g', price: 148 },
      { weight: '200g', price: 297 },
      { weight: '250g', price: 360 },
    ],
  },
  {
    id: 'cashew',
    name: 'Cashew',
    category: 'cashews',
    image: cashewsImg,
    weights: [
      { weight: '100g', price: 128 },
      { weight: '200g', price: 257 },
      { weight: '250g', price: 319 },
    ],
  },
  {
    id: 'pista',
    name: 'Pista',
    category: 'pistachios',
    image: pistasImg,
    weights: [
      { weight: '100g', price: 229 },
      { weight: '200g', price: 500 },
      { weight: '250g', price: 540 },
    ],
  },
  {
    id: 'walnut',
    name: 'Walnut',
    category: 'walnuts',
    image: walnutImg,
    weights: [
      { weight: '100g', price: 225 },
      { weight: '200g', price: 427 },
      { weight: '250g', price: 540 },
    ],
  },
  {
    id: 'black-raisin',
    name: 'Black Raisin',
    category: 'black-raisins',
    image: blkRaisinsImg,
    weights: [
      { weight: '100g', price: 75 },
      { weight: '200g', price: 150 },
      { weight: '250g', price: 187 },
    ],
  },
  {
    id: 'raisin',
    name: 'Raisin',
    category: 'raisins',
    image: raisinsImg,
    weights: [
      { weight: '100g', price: 70 },
      { weight: '200g', price: 140 },
      { weight: '250g', price: 175 },
    ],
  },
  {
    id: 'fig',
    name: 'Fig',
    category: 'figs',
    image: figsImg,
    weights: [
      { weight: '100g', price: 148 },
      { weight: '200g', price: 297 },
      { weight: '250g', price: 370 },
    ],
  },
  {
    id: 'dates',
    name: 'Dates',
    category: 'dates',
    image: datesImg,
    weights: [
      { weight: '100g', price: 55 },
      { weight: '200g', price: 110 },
      { weight: '250g', price: 137 },
    ],
  },
];

// Special Combo Packs (With Authentic Reference Posters & Exact Offer Prices)
export const COMBOS_PRODUCTS = [
  {
    id: 'combo-almond-cashew-walnut',
    name: 'Almond + Cashew + Walnut',
    tagline: 'Triple Power Energy Combo (Each 200g)',
    category: 'combos',
    image: '/images/combos/combo-almond-cashew-walnut-200g.jpg',
    originalPrice: 1100,
    price: 990,
    badge: 'Save ₹110',
    weights: [
      { weight: '600g (200g each)', price: 990 },
    ],
    items: ['Almond (200g)', 'Cashew (200g)', 'Walnut (200g)'],
  },
  {
    id: 'combo-almond-pista-walnut',
    name: 'Almond + Pista + Walnut',
    tagline: 'Brain & Vitality Super Mix (Each 200g)',
    category: 'combos',
    image: '/images/combos/combo-almond-pista-walnut-200g.jpg',
    originalPrice: 1305,
    price: 1200,
    badge: 'Save ₹105',
    weights: [
      { weight: '600g (200g each)', price: 1200 },
    ],
    items: ['Almond (200g)', 'Pista (200g)', 'Walnut (200g)'],
  },
  {
    id: 'combo-walnut-dates',
    name: 'Walnut + Dates',
    tagline: 'Sweet Vitality Duo (Each 200g)',
    category: 'combos',
    image: '/images/combos/combo-walnut-dates-200g.jpg',
    originalPrice: 585,
    price: 500,
    badge: 'Save ₹85',
    weights: [
      { weight: '400g (200g each)', price: 500 },
    ],
    items: ['Walnut (200g)', 'Dates (200g)'],
  },
  {
    id: 'combo-almond-cashew-pista',
    name: 'Almond + Cashew + Pista',
    tagline: 'Royal Festive Trio (Each 200g)',
    category: 'combos',
    image: '/images/combos/combo-almond-cashew-pista-200g.jpg',
    originalPrice: 1116,
    price: 1000,
    badge: 'Save ₹116',
    weights: [
      { weight: '600g (200g each)', price: 1000 },
    ],
    items: ['Almond (200g)', 'Cashew (200g)', 'Pista (200g)'],
  },
  {
    id: 'combo-5in1-energy',
    name: 'Almond + Cashew + Pista + Walnut + Black Raisin',
    tagline: '5-in-1 Ultimate Energy Mix (Each 100g)',
    category: 'combos',
    image: '/images/combos/combo-5in1-energy-100g.jpg',
    originalPrice: 980,
    price: 850,
    badge: 'Save ₹130',
    weights: [
      { weight: '500g (100g each)', price: 850 },
    ],
    items: ['Almond (100g)', 'Cashew (100g)', 'Pista (100g)', 'Walnut (100g)', 'Black Raisin (100g)'],
  },
  {
    id: 'combo-almond-cashew',
    name: 'Almond + Cashew',
    tagline: 'Classic Daily Duo (Each 200g)',
    category: 'combos',
    image: '/images/combos/combo-almond-cashew-200g.jpg',
    originalPrice: 616,
    price: 550,
    badge: 'Save ₹66',
    weights: [
      { weight: '400g (200g each)', price: 550 },
    ],
    items: ['Almond (200g)', 'Cashew (200g)'],
  },
];

// Unified catalog containing the 8 Dry Fruits, Seeds, and Combos
export const PRODUCTS_CATALOG = [
  ...DRY_FRUITS_PRODUCTS,
  ...SEEDS_PRODUCTS,
  ...COMBOS_PRODUCTS,
];

export const CATEGORY_ALIASES = {
  almond: 'almonds',
  almonds: 'almonds',
  cashew: 'cashews',
  cashews: 'cashews',
  pista: 'pistachios',
  pistas: 'pistachios',
  pistachio: 'pistachios',
  pistachios: 'pistachios',
  walnut: 'walnuts',
  walnuts: 'walnuts',
  'black-raisin': 'black-raisins',
  'black-raisins': 'black-raisins',
  blackraisin: 'black-raisins',
  blackraisins: 'black-raisins',
  raisin: 'raisins',
  raisins: 'raisins',
  fig: 'figs',
  figs: 'figs',
  date: 'dates',
  dates: 'dates',
  seed: 'seeds',
  seeds: 'seeds',
  combo: 'combos',
  combos: 'combos',
};

export const CATEGORY_METADATA = {
  'almonds': {
    title: 'Almond',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🥜',
  },
  'cashews': {
    title: 'Cashew',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🌰',
  },
  'pistachios': {
    title: 'Pista',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🟢',
  },
  'walnuts': {
    title: 'Walnut',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🧠',
  },
  'black-raisins': {
    title: 'Black Raisin',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🫐',
  },
  'raisins': {
    title: 'Raisin',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🍇',
  },
  'figs': {
    title: 'Fig',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🍯',
  },
  'dates': {
    title: 'Dates',
    tagline: 'Premium Natural Dry Fruit',
    icon: '🌴',
  },
  'seeds': {
    title: 'Seeds',
    tagline: 'Healthy & Nutrient-Rich Superfoods',
    icon: '🌱',
  },
  'combos': {
    title: 'Special Combos',
    tagline: 'Curated Energy & Value Packs',
    icon: '🎁',
  },
  'all': {
    title: 'All Products',
    tagline: 'Complete Natural Collection',
    icon: '✨',
  },
};

/**
 * Strict category filtering:
 * - Almonds -> Almond only
 * - Cashews -> Cashew only
 * - Pistachios -> Pista only
 * - Walnuts -> Walnut only
 * - Black Raisins -> Black Raisin only
 * - Raisins -> Raisin only
 * - Figs -> Fig only
 * - Dates -> Dates only
 * - Seeds -> All 9 seed varieties
 * - Combos -> Combo offers only
 */
export const getProductsByCategory = (categoryId) => {
  if (!categoryId || categoryId === 'all') {
    return PRODUCTS_CATALOG;
  }
  const normalized = categoryId.toLowerCase();
  const targetCategory = CATEGORY_ALIASES[normalized] || normalized;
  return PRODUCTS_CATALOG.filter((p) => p.category.toLowerCase() === targetCategory);
};

export const getProductById = (productId) => {
  if (!productId) return null;
  const normalized = productId.toLowerCase();
  return PRODUCTS_CATALOG.find((p) => p.id.toLowerCase() === normalized) || null;
};

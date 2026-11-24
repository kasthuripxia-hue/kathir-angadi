/**
 * Seeds Product Catalog Data
 * Reusable product dataset with exact weights and pricing.
 * Note: Product images use neutral placeholders until official product photos are provided.
 */

import watermelonSeedsImg from '../assets/watermelon seeds.jpeg';
import sunflowerSeedsImg from '../assets/sunflower seeds.jpeg';
import pumpkinSeedsImg from '../assets/pumpkin seeds.jpeg';
import flaxSeedsImg from '../assets/flax seeds.jpeg';
import sesameSeedsImg from '../assets/white sesame.jpeg';
import haleemSeedsImg from '../assets/haleem seeds.jpeg';
import cucumberSeedsImg from '../assets/cucumber seeds.jpeg';
import subjaSeedsImg from '../assets/sabja seeds.jpeg';
import chiaSeedsImg from '../assets/chia.jpeg';

export const SEEDS_PRODUCTS = [
  {
    id: 'watermelon-seeds',
    name: 'Watermelon Seeds',
    category: 'seeds',
    image: watermelonSeedsImg,
    weights: [
      { weight: '100g', price: 90 },
      { weight: '200g', price: 180 },
      { weight: '250g', price: 225 },
      { weight: '500g', price: 450 },
    ],
  },
  {
    id: 'sunflower-seeds',
    name: 'Sunflower Seeds',
    category: 'seeds',
    image: sunflowerSeedsImg,
    weights: [
      { weight: '100g', price: 60 },
      { weight: '200g', price: 120 },
      { weight: '250g', price: 150 },
      { weight: '500g', price: 300 },
    ],
  },
  {
    id: 'pumpkin-seeds',
    name: 'Pumpkin Seeds',
    category: 'seeds',
    image: pumpkinSeedsImg,
    weights: [
      { weight: '100g', price: 70 },
      { weight: '200g', price: 140 },
      { weight: '250g', price: 175 },
      { weight: '500g', price: 350 },
    ],
  },
  {
    id: 'flax-seeds',
    name: 'Flax Seeds',
    category: 'seeds',
    image: flaxSeedsImg,
    weights: [
      { weight: '100g', price: 50 },
      { weight: '200g', price: 100 },
      { weight: '250g', price: 125 },
      { weight: '500g', price: 250 },
    ],
  },
  {
    id: 'sesame-seeds',
    name: 'Sesame Seeds',
    category: 'seeds',
    image: sesameSeedsImg,
    weights: [
      { weight: '100g', price: 40 },
      { weight: '200g', price: 80 },
      { weight: '250g', price: 100 },
      { weight: '500g', price: 200 },
    ],
  },
  {
    id: 'haleem-seeds',
    name: 'Haleem Seeds',
    category: 'seeds',
    image: haleemSeedsImg,
    weights: [
      { weight: '100g', price: 50 },
      { weight: '200g', price: 100 },
      { weight: '250g', price: 125 },
      { weight: '500g', price: 250 },
    ],
  },
  {
    id: 'cucumber-seeds',
    name: 'Cucumber Seeds',
    category: 'seeds',
    image: cucumberSeedsImg,
    weights: [
      { weight: '100g', price: 90 },
      { weight: '200g', price: 180 },
      { weight: '250g', price: 225 },
      { weight: '500g', price: 450 },
    ],
  },
  {
    id: 'subja-seeds',
    name: 'Subja Seeds',
    category: 'seeds',
    image: subjaSeedsImg,
    weights: [
      { weight: '100g', price: 40 },
      { weight: '200g', price: 80 },
      { weight: '250g', price: 100 },
      { weight: '500g', price: 200 },
    ],
  },
  {
    id: 'chia-seeds',
    name: 'Chia Seeds',
    category: 'seeds',
    image: chiaSeedsImg,
    weights: [
      { weight: '100g', price: 60 },
      { weight: '200g', price: 120 },
      { weight: '250g', price: 150 },
      { weight: '500g', price: 300 },
    ],
  },
];

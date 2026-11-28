// Asset image mapper for Kathir Angadi
// Maps bundled assets so database records can reference them seamlessly

import almondsImg from '../assets/almonds.jpeg';
import cashewsImg from '../assets/cashews.jpeg';
import pistasImg from '../assets/pistas.jpeg';
import walnutImg from '../assets/walnut.jpeg';
import blkRaisinsImg from '../assets/blk raisins.jpeg';
import raisinsImg from '../assets/raisins.jpeg';
import figsImg from '../assets/figs.jpeg';
import datesImg from '../assets/dates.jpeg';

import watermelonSeedsImg from '../assets/watermelon seeds.jpeg';
import sunflowerSeedsImg from '../assets/sunflower seeds.jpeg';
import pumpkinSeedsImg from '../assets/pumpkin seeds.jpeg';
import flaxSeedsImg from '../assets/flax seeds.jpeg';
import sesameSeedsImg from '../assets/white sesame.jpeg';
import haleemSeedsImg from '../assets/haleem seeds.jpeg';
import cucumberSeedsImg from '../assets/cucumber seeds.jpeg';
import subjaSeedsImg from '../assets/sabja seeds.jpeg';
import chiaSeedsImg from '../assets/chia.jpeg';

import slide2 from '../assets/slider-2.jpg';
import slide3 from '../assets/slider-3.jpg';
import slide4 from '../assets/slider-4.jpg';
import slide5 from '../assets/slider-5.jpg';

export const LOCAL_ASSETS = {
  // Dry fruits
  almond: almondsImg,
  cashew: cashewsImg,
  pista: pistasImg,
  walnut: walnutImg,
  'black-raisin': blkRaisinsImg,
  raisin: raisinsImg,
  fig: figsImg,
  dates: datesImg,

  // Seeds
  'watermelon-seeds': watermelonSeedsImg,
  'sunflower-seeds': sunflowerSeedsImg,
  'pumpkin-seeds': pumpkinSeedsImg,
  'flax-seeds': flaxSeedsImg,
  'sesame-seeds': sesameSeedsImg,
  'haleem-seeds': haleemSeedsImg,
  'cucumber-seeds': cucumberSeedsImg,
  'subja-seeds': subjaSeedsImg,
  'chia-seeds': chiaSeedsImg,

  // Filename mappings
  'almonds.jpeg': almondsImg,
  'cashews.jpeg': cashewsImg,
  'pistas.jpeg': pistasImg,
  'walnut.jpeg': walnutImg,
  'blk raisins.jpeg': blkRaisinsImg,
  'raisins.jpeg': raisinsImg,
  'figs.jpeg': figsImg,
  'dates.jpeg': datesImg,
  'watermelon seeds.jpeg': watermelonSeedsImg,
  'sunflower seeds.jpeg': sunflowerSeedsImg,
  'pumpkin seeds.jpeg': pumpkinSeedsImg,
  'flax seeds.jpeg': flaxSeedsImg,
  'white sesame.jpeg': sesameSeedsImg,
  'haleem seeds.jpeg': haleemSeedsImg,
  'cucumber seeds.jpeg': cucumberSeedsImg,
  'sabja seeds.jpeg': subjaSeedsImg,
  'chia.jpeg': chiaSeedsImg,

  // Banners
  'slider-2.jpg': slide2,
  'slider-3.jpg': slide3,
  'slider-4.jpg': slide4,
  'slider-5.jpg': slide5,
};

export const resolveImageUrl = (imageSrc, idFallback) => {
  if (!imageSrc) {
    if (idFallback && LOCAL_ASSETS[idFallback]) return LOCAL_ASSETS[idFallback];
    return '/assets/logo.jpeg';
  }
  // If it's already an http(s) URL or data URI, return as-is
  if (imageSrc.startsWith('http://') || imageSrc.startsWith('https://') || imageSrc.startsWith('data:')) {
    return imageSrc;
  }
  // Check exact asset map key
  const filename = imageSrc.split('/').pop();
  if (LOCAL_ASSETS[filename]) {
    return LOCAL_ASSETS[filename];
  }
  if (idFallback && LOCAL_ASSETS[idFallback]) {
    return LOCAL_ASSETS[idFallback];
  }
  return imageSrc;
};


/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 * Part of the Robbo Open edX distribution. See NOTICE at repository root.
 */
import {
  changeCropRatio,
  CROP_RATIOS,
  fitsCatalogFrame,
  getCatalogFrameRatio,
  getCropFileName,
  getDefaultCropRatio,
  getInitialCrop,
  getOutputSize,
  getRecommendedSize,
  getSafeZone,
  isBelowRecommended,
} from './utils';

describe('course card image proportions', () => {
  it('shows 16:9 to 4:3 pictures whole and clamps the rest', () => {
    expect(getCatalogFrameRatio({ width: 1600, height: 900 })).toBeCloseTo(16 / 9);
    expect(getCatalogFrameRatio({ width: 1200, height: 900 })).toBeCloseTo(4 / 3);
    expect(getCatalogFrameRatio({ width: 905, height: 572 })).toBeCloseTo(905 / 572);
    expect(getCatalogFrameRatio({ width: 2000, height: 800 })).toBeCloseTo(16 / 9);
    expect(getCatalogFrameRatio({ width: 900, height: 900 })).toBeCloseTo(4 / 3);
  });

  it('warns only outside 16:9…4:3', () => {
    expect(fitsCatalogFrame({ width: 1600, height: 900 })).toBe(true);
    expect(fitsCatalogFrame({ width: 1200, height: 900 })).toBe(true);
    expect(fitsCatalogFrame({ width: 905, height: 572 })).toBe(true);
    expect(fitsCatalogFrame({ width: 2000, height: 800 })).toBe(false);
    expect(fitsCatalogFrame({ width: 900, height: 900 })).toBe(false);
  });

  it('recommends 1200×900 for 4:3 and 1600×900 for 16:9', () => {
    expect(getRecommendedSize(4 / 3)).toEqual({ width: 1200, height: 900 });
    expect(getRecommendedSize(16 / 9)).toEqual({ width: 1600, height: 900 });
    expect(getRecommendedSize(905 / 572)).toEqual({ width: 1600, height: 900 });
    expect(getRecommendedSize(1.4)).toEqual({ width: 1200, height: 900 });
    expect(isBelowRecommended({ width: 1600, height: 900 })).toBe(false);
    expect(isBelowRecommended({ width: 1280, height: 720 })).toBe(true);
    expect(isBelowRecommended({ width: 1200, height: 900 })).toBe(false);
  });

  it('keeps the whole 16:9 picture as the safe zone and the 16:9 band of a 4:3 one', () => {
    expect(getSafeZone({ width: 1600, height: 900 })).toEqual({
      x: 0,
      y: 0,
      width: 1600,
      height: 900,
    });
    expect(getSafeZone({ width: 1200, height: 900 })).toEqual({
      x: 0,
      y: 112.5,
      width: 1200,
      height: 675,
    });
  });

  it('starts the crop with the frame closer to the picture', () => {
    expect(getDefaultCropRatio({ width: 1920, height: 1080 })).toBe('16:9');
    expect(getDefaultCropRatio({ width: 1200, height: 900 })).toBe('4:3');
    expect(getDefaultCropRatio({ width: 600, height: 800 })).toBe('4:3');
  });

  it('changes the frame over the same spot', () => {
    const size = { width: 2400, height: 1800 };
    const crop = getInitialCrop(size, CROP_RATIOS['4:3']);
    expect(crop).toEqual({
      x: 0,
      y: 0,
      width: 2400,
      height: 1800,
    });
    const wide = changeCropRatio(crop, size, CROP_RATIOS['4:3'], CROP_RATIOS['16:9']);
    expect(wide.width).toBeCloseTo(2400);
    expect(wide.height).toBeCloseTo(1350);
    expect(wide.y).toBeCloseTo(225); // centred where the 4:3 frame was
    expect(getOutputSize(wide, CROP_RATIOS['16:9'])).toEqual({ width: 1600, height: 900 });
  });

  it('keeps the zoom when the frame changes', () => {
    const size = { width: 905, height: 572 };
    const narrow = getInitialCrop(size, CROP_RATIOS['4:3']); // zoomed out: the full height
    expect(Math.round(narrow.width)).toBe(763);
    const wide = changeCropRatio(narrow, size, CROP_RATIOS['4:3'], CROP_RATIOS['16:9']);
    expect(wide.width).toBeCloseTo(905); // zoomed out again: the full width
    expect(wide.x).toBeCloseTo(0);
  });

  it('names the file after the frame', () => {
    const url = 'https://studio.example/asset-v1:A+B+C+type@asset+block@cover-4x3.png';
    expect(getCropFileName(url, '16:9')).toBe('cover-16x9.png');
    expect(getCropFileName('https://studio.example/asset-v1:A+B+C+type@asset+block@photo.jpeg')).toBe('photo-4x3.jpg');
  });
});

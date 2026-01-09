export class VisualController {
  constructor(indicatorConfig) {
    this.indicator = indicatorConfig;
  }

  getFlaskColor(pH) {
    const [minPH, maxPH] = this.indicator.transitionRange;
    
    if (pH < minPH) {
      return this.indicator.colors.acidic;
    }
    
    if (pH >= minPH && pH <= maxPH) {
      const ratio = (pH - minPH) / (maxPH - minPH);
      return this.interpolateColor(
        this.indicator.colors.acidic,
        this.indicator.colors.basic,
        ratio
      );
    }
    
    return this.indicator.colors.basic;
  }

  interpolateColor(color1, color2, ratio) {
    const c1 = this.hexToRgb(color1);
    const c2 = this.hexToRgb(color2);
    
    const r = Math.round(c1.r + (c2.r - c1.r) * ratio);
    const g = Math.round(c1.g + (c2.g - c1.g) * ratio);
    const b = Math.round(c1.b + (c2.b - c1.b) * ratio);
    
    return `rgb(${r}, ${g}, ${b})`;
  }

  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  }

  getFlaskHeight(currentVolume, maxVolume = 100) {
    return Math.min((currentVolume / maxVolume) * 100, 100);
  }

  getBuretHeight(volumeUsed, maxVolume = 50) {
    return Math.max(((maxVolume - volumeUsed) / maxVolume) * 100, 0);
  }

  getPHIndicatorPosition(pH) {
    return (pH / 14) * 100;
  }
}

import { CONSTANTS } from '../constants/CONSTANTS.js';

export class SimulationEngine {
  constructor(acidConc, baseConc, acidVolume, acidConfig, baseConfig) {
    this.M_acid = acidConc;
    this.M_base = baseConc;
    this.V_acid_initial_mL = acidVolume;
    this.V_titrant_added_mL = 0;
    this.acidConfig = acidConfig;
    this.baseConfig = baseConfig;
  }

  calculateMoles() {
    const V_acid_L = this.V_acid_initial_mL / CONSTANTS.ML_TO_L;
    const V_titrant_L = this.V_titrant_added_mL / CONSTANTS.ML_TO_L;
    
    const n_acid_start = this.M_acid * V_acid_L;
    const n_base_added = this.M_base * V_titrant_L;
    const V_total_L = V_acid_L + V_titrant_L;
    
    return { n_acid_start, n_base_added, V_total_L };
  }

  calculatePH() {
    const { n_acid_start, n_base_added, V_total_L } = this.calculateMoles();
    
    if (V_total_L === 0) return 7.0;

    const tolerance = CONSTANTS.NEUTRALITY_TOLERANCE;
    
    if (Math.abs(n_acid_start - n_base_added) < tolerance) {
      return this.acidConfig.equivalencePH;
    }
    
    if (n_acid_start > n_base_added) {
      const excess_moles = n_acid_start - n_base_added;
      const concentration = excess_moles / V_total_L;
      if (concentration <= 0) return this.acidConfig.equivalencePH;
      
      let pH = -Math.log10(concentration);
      
      if (this.acidConfig.strength === "weak") {
        pH = pH + (1 - this.acidConfig.strengthFactor) * 2;
      }
      
      return pH;
    }
    
    const excess_moles = n_base_added - n_acid_start;
    const concentration = excess_moles / V_total_L;
    if (concentration <= 0) return this.acidConfig.equivalencePH;
    
    let pOH = -Math.log10(concentration);
    
    if (this.baseConfig.strength === "weak") {
      pOH = pOH + (1 - this.baseConfig.strengthFactor) * 2;
    }
    
    return 14.0 - pOH;
  }

  getStage() {
    const pH = this.calculatePH();
    const eqPH = this.acidConfig.equivalencePH;
    
    if (pH < eqPH - 0.5) return 'Acidic';
    if (pH > eqPH + 0.5) return 'Basic';
    return 'Neutral';
  }

  addVolume(volumeToAdd_mL) {
    this.V_titrant_added_mL += volumeToAdd_mL;
  }

  generateCurveData(maxVolume_mL) {
    const data = [];
    const step = CONSTANTS.CURVE_STEP_ML;
    const originalVolume = this.V_titrant_added_mL;
    
    for (let v = 0; v <= maxVolume_mL; v += step) {
      this.V_titrant_added_mL = v;
      const pH = this.calculatePH();
      data.push({ 
        volume: parseFloat(v.toFixed(2)), 
        pH: parseFloat(pH.toFixed(2)) 
      });
    }
    
    this.V_titrant_added_mL = originalVolume;
    return data;
  }

  isNearEquivalence() {
    const { n_acid_start, n_base_added } = this.calculateMoles();
    const ratio = n_base_added / n_acid_start;
    return ratio > CONSTANTS.NEAR_EQUIVALENCE_MIN && ratio < CONSTANTS.NEAR_EQUIVALENCE_MAX;
  }

  reset() {
    this.V_titrant_added_mL = 0;
  }
  
  getCurrentVolume() {
    return this.V_titrant_added_mL;
  }
}

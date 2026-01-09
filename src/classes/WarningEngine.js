import { CONSTANTS } from '../constants/CONSTANTS.js';

export class WarningEngine {
  checkIndicatorMatch(acidConfig, indicatorConfig) {
    const eqPH = acidConfig.equivalencePH;
    const [minPH, maxPH] = indicatorConfig.transitionRange;
    const inRange = eqPH >= minPH - 1 && eqPH <= maxPH + 1;
    
    return {
      isGoodMatch: inRange,
      warning: !inRange ? `⚠️ ${indicatorConfig.name} may not show a clear endpoint for this titration` : null,
      suggestion: !inRange ? "Consider using an indicator with transition range near pH " + eqPH.toFixed(1) : null
    };
  }

  checkConcentrationRatio(acidConc, baseConc) {
    const ratio = acidConc / baseConc;
    
    if (ratio > 5 || ratio < 0.2) {
      return {
        warning: "⚠️ Large concentration difference detected",
        suggestion: "Very different concentrations may require excessive titrant volume or cause a weak endpoint"
      };
    }
    
    return { warning: null, suggestion: null };
  }

  checkVolumeRange(acidVolume, acidConc, baseConc) {
    const molesAcid = (acidVolume / CONSTANTS.ML_TO_L) * acidConc;
    const volumeNeeded = (molesAcid / baseConc) * CONSTANTS.ML_TO_L;
    
    if (volumeNeeded > CONSTANTS.MAX_VOLUME_ML) {
      return {
        warning: "⚠️ Titration may require excessive base volume",
        suggestion: `Estimated ${volumeNeeded.toFixed(1)} mL needed. Consider increasing base concentration or reducing acid volume.`
      };
    }
    
    return { warning: null, suggestion: null };
  }

  validateState(pH, volumeAdded) {
    if (isNaN(pH) || !isFinite(pH)) {
      return {
        isValid: false,
        error: "⛔ Invalid pH value detected",
        action: "Please reset the simulation"
      };
    }
    
    if (pH < CONSTANTS.PH_MIN || pH > CONSTANTS.PH_MAX) {
      return {
        isValid: false,
        error: "⛔ pH out of valid range (0-14)",
        action: "Please reset the simulation"
      };
    }
    
    if (volumeAdded < 0) {
      return {
        isValid: false,
        error: "⛔ Invalid volume state",
        action: "Please reset the simulation"
      };
    }
    
    return { isValid: true };
  }

  getAllWarnings(state) {
    const warnings = [];
    
    const indicatorCheck = this.checkIndicatorMatch(state.acidConfig, state.indicatorConfig);
    if (indicatorCheck.warning) warnings.push(indicatorCheck);
    
    const concCheck = this.checkConcentrationRatio(state.acidConc, state.baseConc);
    if (concCheck.warning) warnings.push(concCheck);
    
    const volumeCheck = this.checkVolumeRange(state.acidVolume, state.acidConc, state.baseConc);
    if (volumeCheck.warning) warnings.push(volumeCheck);
    
    return warnings;
  }
}

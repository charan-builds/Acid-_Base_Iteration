export class AITutor {
  getExplanation(state) {
    const { pH, stage, acidType, baseType, volumeAdded, isNearEq } = state;
    
    if (isNearEq) {
      if (acidType.strength === "weak") {
        return `🎯 You're approaching the equivalence point! With ${acidType.name}, notice how the pH is rising more gradually than with a strong acid. The equivalence point will be above pH 7 (around ${acidType.equivalencePH.toFixed(1)}) because the conjugate base is weakly basic.`;
      }
      return `🎯 You're at the CRITICAL ZONE! Just a single drop can cause a massive pH jump from ~4 to ~10. This is the equivalence point where moles of H⁺ exactly equal moles of OH⁻. Watch the indicator change!`;
    }
    
    if (stage === 'Acidic') {
      if (acidType.strength === "weak") {
        return `The solution is acidic but notice the pH is higher than it would be with a strong acid at the same concentration. ${acidType.name} only partially dissociates, so there are fewer H⁺ ions than expected. You're also building a buffer region as you add base!`;
      }
      return `Excess H⁺ ions dominate the solution. ${acidType.name} is a strong acid, so it's fully dissociated. As you add ${baseType.name}, the OH⁻ ions neutralize H⁺ one-to-one, but there's still plenty of acid left. The pH rises slowly.`;
    }
    
    if (stage === 'Neutral') {
      const eqPH = acidType.equivalencePH;
      if (Math.abs(eqPH - 7.0) > 0.5) {
        return `⚡ EQUIVALENCE POINT REACHED! Moles of acid = moles of base. Notice the pH is ${eqPH.toFixed(1)}, NOT 7.0! This is because ${acidType.name} is a weak acid. The conjugate base formed is weakly basic, shifting the equivalence pH upward.`;
      }
      return `⚡ PERFECT NEUTRALIZATION! Moles of H⁺ from ${acidType.name} exactly equal moles of OH⁻ from ${baseType.name}. With both being strong, the equivalence point is exactly pH 7.0. This is the steepest part of the titration curve!`;
    }
    
    return `Now excess OH⁻ ions dominate. You've passed the equivalence point and are adding extra ${baseType.name}. The pH rises slowly again as the solution becomes increasingly basic. The curve plateaus because the concentration of excess base is diluted by the total volume.`;
  }

  getChemistryInsight(acidConfig, baseConfig, indicatorConfig) {
    const acidStrength = acidConfig.strength;
    const baseStrength = baseConfig.strength;
    
    if (acidStrength === "strong" && baseStrength === "strong") {
      return `💡 Perfect match! Strong acid-strong base titrations have the sharpest equivalence point and work well with most indicators. ${indicatorConfig.name} will show a clear, dramatic color change.`;
    }
    
    if (acidStrength === "weak" && baseStrength === "strong") {
      return `💡 Weak acid titration! The curve will be less steep, with a buffer region visible. The equivalence point is above pH 7, so ${indicatorConfig.name} is ${indicatorConfig.transitionRange[0] > 7 ? 'ideal' : 'not ideal'} for this titration.`;
    }
    
    return `💡 Interesting combination! Pay attention to how the indicator's transition range matches the equivalence point for accurate results.`;
  }
}

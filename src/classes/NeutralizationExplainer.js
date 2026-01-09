export class NeutralizationExplainer {
  getIonCounts(simulation) {
    const { n_acid_start, n_base_added } = simulation.calculateMoles();
    
    const H_ions_initial = Math.round(n_acid_start * 1000);
    const OH_ions_added = Math.round(n_base_added * 1000);
    
    const pairs_formed = Math.min(H_ions_initial, OH_ions_added);
    const H_ions_excess = Math.max(0, H_ions_initial - OH_ions_added);
    const OH_ions_excess = Math.max(0, OH_ions_added - H_ions_initial);
    
    return {
      H_initial: H_ions_initial,
      OH_added: OH_ions_added,
      pairs: pairs_formed,
      H_excess: H_ions_excess,
      OH_excess: OH_ions_excess
    };
  }

  getExplanationText(ionCounts, stage) {
    const { H_initial, OH_added, pairs, H_excess, OH_excess } = ionCounts;
    
    if (stage === 'Acidic') {
      return `Started with ${H_initial} H⁺ ions. Added ${OH_added} OH⁻ ions. 
${pairs} pairs formed water (H₂O). 
${H_excess} H⁺ ions remain → Solution is ACIDIC.`;
    }
    
    if (stage === 'Neutral') {
      return `Started with ${H_initial} H⁺ ions. Added ${OH_added} OH⁻ ions. 
${pairs} pairs formed water (H₂O). 
✨ All ions paired! 0 excess → Solution is NEUTRAL.`;
    }
    
    return `Started with ${H_initial} H⁺ ions. Added ${OH_added} OH⁻ ions. 
${pairs} pairs formed water (H₂O). 
${OH_excess} OH⁻ ions remain → Solution is BASIC.`;
  }
}

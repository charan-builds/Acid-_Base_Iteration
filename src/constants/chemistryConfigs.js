export const ACID_CONFIGS = {
  HCl: {
    name: "Hydrochloric Acid (HCl)",
    strength: "strong",
    strengthFactor: 1.0,
    defaultColor: "#E8F4F8",
    equivalencePH: 7.0,
    description: "Strong monoprotic acid - completely dissociates in water",
    safetyNote: "Corrosive - handle with care",
    formula: "HCl",
    molecularEq: (base) => `HCl(aq) + ${base}(aq) → ${base === 'NaOH' ? 'NaCl' : base === 'KOH' ? 'KCl' : base === 'NH3' ? 'NH4Cl' : 'salt'}(aq) + H₂O(l)`,
    ionicEq: "H⁺(aq) + OH⁻(aq) → H₂O(l)",
    explanation: "Strong acid completely dissociates into H⁺ and Cl⁻. The H⁺ neutralizes OH⁻ to form water."
  },
  CH3COOH: {
    name: "Acetic Acid (CH₃COOH)",
    strength: "weak",
    strengthFactor: 0.85,
    defaultColor: "#FFF8DC",
    equivalencePH: 8.72,
    description: "Weak acid found in vinegar - partial dissociation",
    safetyNote: "Mild acid - household chemical",
    formula: "CH₃COOH",
    molecularEq: (base) => `CH₃COOH(aq) + ${base}(aq) → ${base === 'NaOH' ? 'CH₃COONa' : base === 'KOH' ? 'CH₃COOK' : 'salt'}(aq) + H₂O(l)`,
    ionicEq: "CH₃COOH(aq) + OH⁻(aq) → CH₃COO⁻(aq) + H₂O(l)",
    explanation: "Weak acid partially dissociates. The acetic acid molecule directly reacts with OH⁻ to form acetate ion and water."
  },
  H2SO4: {
    name: "Sulfuric Acid (H₂SO₄)",
    strength: "strong",
    strengthFactor: 1.0,
    defaultColor: "#E8F4F8",
    equivalencePH: 7.0,
    description: "Strong diprotic acid - industrial acid (modeled as monoprotic for simplicity)",
    safetyNote: "Highly corrosive - extreme caution",
    formula: "H₂SO₄",
    molecularEq: (base) => `H₂SO₄(aq) + 2${base}(aq) → ${base === 'NaOH' ? 'Na₂SO₄' : base === 'KOH' ? 'K₂SO₄' : 'salt'}(aq) + 2H₂O(l) [simplified]`,
    ionicEq: "H⁺(aq) + OH⁻(aq) → H₂O(l) [1st proton only]",
    explanation: "Diprotic acid modeled as monoprotic. In reality, releases 2 H⁺ ions, but simplified here for 1:1 stoichiometry."
  },
  HNO3: {
    name: "Nitric Acid (HNO₃)",
    strength: "strong",
    strengthFactor: 1.0,
    defaultColor: "#FFF4E6",
    equivalencePH: 7.0,
    description: "Strong monoprotic acid - used in fertilizers",
    safetyNote: "Corrosive and oxidizing",
    formula: "HNO₃",
    molecularEq: (base) => `HNO₃(aq) + ${base}(aq) → ${base === 'NaOH' ? 'NaNO₃' : base === 'KOH' ? 'KNO₃' : 'salt'}(aq) + H₂O(l)`,
    ionicEq: "H⁺(aq) + OH⁻(aq) → H₂O(l)",
    explanation: "Strong acid fully dissociates. H⁺ ions neutralize OH⁻ in a 1:1 ratio to produce water."
  },
  H2CO3: {
    name: "Carbonic Acid (H₂CO₃)",
    strength: "weak",
    strengthFactor: 0.80,
    defaultColor: "#F0F8FF",
    equivalencePH: 8.35,
    description: "Weak diprotic acid - found in carbonated water (modeled as monoprotic for simplicity)",
    safetyNote: "Mild - naturally occurring",
    formula: "H₂CO₃",
    molecularEq: (base) => `H₂CO₃(aq) + ${base}(aq) → ${base === 'NaOH' ? 'NaHCO₃' : 'salt'}(aq) + H₂O(l) [1st proton]`,
    ionicEq: "H₂CO₃(aq) + OH⁻(aq) → HCO₃⁻(aq) + H₂O(l)",
    explanation: "Weak diprotic acid modeled as monoprotic. First proton neutralizes OH⁻ to form bicarbonate."
  }
};

export const BASE_CONFIGS = {
  NaOH: {
    name: "Sodium Hydroxide (NaOH)",
    strength: "strong",
    strengthFactor: 1.0,
    defaultColor: "#F0E6FF",
    description: "Strong base - completely dissociates to OH⁻",
    safetyNote: "Caustic - avoid skin contact",
    formula: "NaOH"
  },
  NH3: {
    name: "Ammonia (NH₃)",
    strength: "weak",
    strengthFactor: 0.85,
    defaultColor: "#E6F7FF",
    description: "Weak base - accepts protons in solution",
    safetyNote: "Irritating vapor - use in ventilated area",
    formula: "NH₃"
  },
  KOH: {
    name: "Potassium Hydroxide (KOH)",
    strength: "strong",
    strengthFactor: 1.0,
    defaultColor: "#F5E6FF",
    description: "Strong base - similar to NaOH",
    safetyNote: "Caustic - very hygroscopic",
    formula: "KOH"
  },
  CaOH2: {
    name: "Calcium Hydroxide (Ca(OH)₂)",
    strength: "strong",
    strengthFactor: 1.0,
    defaultColor: "#E8F5E9",
    description: "Strong base - used in water treatment",
    safetyNote: "Caustic - sparingly soluble",
    formula: "Ca(OH)₂"
  }
};

export const INDICATOR_CONFIGS = {
  phenolphthalein: {
    name: "Phenolphthalein",
    transitionRange: [8.2, 10.0],
    colors: {
      acidic: "#E8F4F8",
      basic: "#FB2FB5"
    },
    description: "Colorless in acid, pink in base. Best for strong acid-strong base titrations."
  },
  methylOrange: {
    name: "Methyl Orange",
    transitionRange: [3.1, 4.4],
    colors: {
      acidic: "#FF6B6B",
      basic: "#FFD93D"
    },
    description: "Red in strong acid, yellow in base. Best for strong acid-weak base titrations."
  },
  bromothymolBlue: {
    name: "Bromothymol Blue",
    transitionRange: [6.0, 7.6],
    colors: {
      acidic: "#FFE66D",
      basic: "#4D96FF"
    },
    description: "Yellow in acid, blue in base. Good for near-neutral titrations."
  }
};

export const LAB_PRESETS = {
  beginner: {
    name: "Beginner Lab",
    description: "Strong acid + Strong base - classic titration with sharp equivalence point",
    acid: "HCl",
    base: "NaOH",
    indicator: "phenolphthalein",
    acidConc: 0.1,
    baseConc: 0.1,
    acidVolume: 50
  },
  weakAcid: {
    name: "Weak Acid Lab",
    description: "Acetic acid titration - observe the buffer region and higher equivalence pH",
    acid: "CH3COOH",
    base: "NaOH",
    indicator: "phenolphthalein",
    acidConc: 0.1,
    baseConc: 0.1,
    acidVolume: 50
  },
  indicatorCompare: {
    name: "Indicator Comparison",
    description: "Same titration, different indicators - see which works best!",
    acid: "HCl",
    base: "NaOH",
    indicator: "bromothymolBlue",
    acidConc: 0.1,
    baseConc: 0.1,
    acidVolume: 50
  },
  freeExplore: {
    name: "Free Exploration",
    description: "Customize everything - create your own experiments",
    acid: "HCl",
    base: "NaOH",
    indicator: "phenolphthalein",
    acidConc: 0.1,
    baseConc: 0.1,
    acidVolume: 50
  }
};

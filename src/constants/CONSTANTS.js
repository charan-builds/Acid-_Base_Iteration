export const CONSTANTS = {
  // Pouring parameters
  AUTO_POUR_STEP_ML: 0.1,
  MAX_VOLUME_ML: 100,
  
  // Equivalence detection
  NEAR_EQUIVALENCE_MIN: 0.95,
  NEAR_EQUIVALENCE_MAX: 1.05,
  NEUTRALITY_TOLERANCE: 0.00001,
  
  // pH bounds
  PH_MIN: 0,
  PH_MAX: 14,
  
  // Graph generation
  CURVE_STEP_ML: 0.1,
  
  // Unit conversion
  ML_TO_L: 1000
};

export const POUR_STATES = {
  IDLE: 'idle',
  POURING: 'pouring',
  PAUSED: 'paused',
  STOPPED: 'stopped'
};

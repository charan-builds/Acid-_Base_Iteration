import { POUR_STATES } from '../constants/CONSTANTS.js';

export class PourController {
  constructor() {
    this.state = POUR_STATES.IDLE;
  }

  canStartPour() {
    return this.state === POUR_STATES.IDLE;
  }

  canPause() {
    return this.state === POUR_STATES.POURING;
  }

  canResume() {
    return this.state === POUR_STATES.PAUSED;
  }

  canStop() {
    return this.state === POUR_STATES.POURING || this.state === POUR_STATES.PAUSED;
  }

  canReset() {
    return this.state === POUR_STATES.STOPPED || this.state === POUR_STATES.IDLE;
  }

  startPour() {
    if (this.canStartPour()) {
      this.state = POUR_STATES.POURING;
      return true;
    }
    return false;
  }

  pause() {
    if (this.canPause()) {
      this.state = POUR_STATES.PAUSED;
      return true;
    }
    return false;
  }

  resume() {
    if (this.canResume()) {
      this.state = POUR_STATES.POURING;
      return true;
    }
    return false;
  }

  stop() {
    if (this.canStop()) {
      this.state = POUR_STATES.STOPPED;
      return true;
    }
    return false;
  }

  reset() {
    if (this.canReset()) {
      this.state = POUR_STATES.IDLE;
      return true;
    }
    return false;
  }

  isPouring() {
    return this.state === POUR_STATES.POURING;
  }

  isStopped() {
    return this.state === POUR_STATES.STOPPED;
  }

  isIdle() {
    return this.state === POUR_STATES.IDLE;
  }

  getStateLabel() {
    const labels = {
      [POUR_STATES.IDLE]: 'Ready',
      [POUR_STATES.POURING]: 'Pouring...',
      [POUR_STATES.PAUSED]: 'Paused',
      [POUR_STATES.STOPPED]: 'Complete'
    };
    return labels[this.state];
  }
}

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts';
import { Beaker, Play, Pause, RotateCcw, BookOpen, Sparkles, FlaskConical, Droplet } from 'lucide-react';
import { CONSTANTS, POUR_STATES } from '../constants/CONSTANTS.js';
import { ACID_CONFIGS, BASE_CONFIGS, INDICATOR_CONFIGS, LAB_PRESETS } from '../constants/chemistryConfigs.js';
import { WarningEngine } from '../classes/WarningEngine.js';
import { NeutralizationExplainer } from '../classes/NeutralizationExplainer.js';
import { PourController } from '../classes/PourController.js';
import { SimulationEngine } from '../classes/SimulationEngine.js';
import { VisualController } from '../classes/VisualController.js';
import { AITutor } from '../classes/AITutor.js';
import './TitrationVisualizer.css';

export default function TitrationVisualizer({ labType,comparision,mode}) {
  const [acidConc, setAcidConc] = useState(0.1);
  const [baseConc, setBaseConc] = useState(0.1);
  const [acidVolume, setAcidVolume] = useState(50);
  const [dropSize, setDropSize] = useState(1);
  
  const [selectedAcid, setSelectedAcid] = useState('HCl');
  const [selectedBase, setSelectedBase] = useState('NaOH');
  const [selectedIndicator, setSelectedIndicator] = useState('phenolphthalein');
  const [currentPreset, setCurrentPreset] = useState('beginner');
  
  const [isRunning, setIsRunning] = useState(false);
  const [beginnerMode, setBeginnerMode] = useState(true);
  const [currentPH, setCurrentPH] = useState(1.0);
  const [stage, setStage] = useState('Acidic');
  const [volumeAdded, setVolumeAdded] = useState(0);
  const [chartData, setChartData] = useState([]);
  const [isNearEquivalence, setIsNearEquivalence] = useState(false);
  
  const [show1to1Mode, setShow1to1Mode] = useState(false);
  const [jumpInfo, setJumpInfo] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [validationError, setValidationError] = useState(null);
  const [showWarningDetails, setShowWarningDetails] = useState(false);
  const [finalStateExplanation, setFinalStateExplanation] = useState(null);
  
  const [showReactionPanel, setShowReactionPanel] = useState(true);
  const [savedExperiments, setSavedExperiments] = useState([]);
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizResult, setQuizResult] = useState(null);
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  
  const [rippleActive, setRippleActive] = useState(false);
  const [colorTransitionActive, setColorTransitionActive] = useState(false);
  const [phChangeRate, setPhChangeRate] = useState('slow');
  const [previousPH, setPreviousPH] = useState(1.0);
  const [targetColor, setTargetColor] = useState('#E8F4F8');
  const [currentColor, setCurrentColor] = useState('#E8F4F8');
  const [compareMode, setCompareMode] = useState('none');
// 'none' | 'compare' | 'merge'
  const simulationRef = useRef(null);
  const visualsRef = useRef(null);
  const aiTutorRef = useRef(new AITutor());
  const intervalRef = useRef(null);
  const colorTransitionRef = useRef(null);
  const warningEngineRef = useRef(new WarningEngine());
  const neutralizationExplainerRef = useRef(new NeutralizationExplainer());
  const pourControllerRef = useRef(new PourController());

  const acidConfig = useMemo(() => ACID_CONFIGS[selectedAcid], [selectedAcid]);
  const baseConfig = useMemo(() => BASE_CONFIGS[selectedBase], [selectedBase]);
  const indicatorConfig = useMemo(() => INDICATOR_CONFIGS[selectedIndicator], [selectedIndicator]);

  const pourState = pourControllerRef.current.state;

  useEffect(() => {
    simulationRef.current = new SimulationEngine(acidConc, baseConc, acidVolume, acidConfig, baseConfig);
    visualsRef.current = new VisualController(indicatorConfig);
    
    const initialColor = visualsRef.current.getFlaskColor(1.0);
    setCurrentColor(initialColor);
    setTargetColor(initialColor);
    
    updateDisplay();
    regenerateCurve();
    checkWarnings();
  }, [acidConc, baseConc, acidVolume, acidConfig, baseConfig, indicatorConfig]);
  useEffect(() => {
  if (labType === 'beginner') {
    setBeginnerMode(true);
  }
  if (mode === 'manual') {
    setBeginnerMode(false);
  }
}, [labType, mode]);

  const checkWarnings = () => {
    const warningList = warningEngineRef.current.getAllWarnings({
      acidConfig,
      indicatorConfig,
      acidConc,
      baseConc,
      acidVolume
    });
    setWarnings(warningList);
  };
  const getPHZone = () => {
  if (isNearEquivalence) return 'Equivalence Point';
  if (currentPH < 6) return 'Acidic / Buffer Region';
  if (currentPH > 8) return 'Basic Region';
  return 'Neutral Zone';
};

  const updateDisplay = () => {
    if (!simulationRef.current) return;
    
    const pH = simulationRef.current.calculatePH();
    const stage = simulationRef.current.getStage();
    const volume = simulationRef.current.getCurrentVolume();
    const nearEq = simulationRef.current.isNearEquivalence();
    
    const validation = warningEngineRef.current.validateState(pH, volume);
    if (!validation.isValid) {
      setValidationError(validation);
      pauseTitration();
      return;
    } else {
      setValidationError(null);
    }
    
    if (volume !== volumeAdded) {
      triggerRipple(nearEq);
    }
    const deltaPH = Math.abs(currentPH - previousPH);
    if (deltaPH > 0.8) {
     setPhChangeRate('rapid');
    } else {
     setPhChangeRate('slow');
    }
    const newTargetColor = visualsRef.current?.getFlaskColor(pH) || '#E8F4F8';
    if (newTargetColor !== targetColor) {
      startColorTransition(newTargetColor, pH, previousPH);
    }
    
    setPreviousPH(pH);
    setCurrentPH(pH);
    setStage(stage);
    setVolumeAdded(volume);
    setIsNearEquivalence(nearEq);
    if (nearEq && isRunning) {
  pauseTitration();
  setFinalStateExplanation(
    `🎯 Equivalence Point Reached!
At this point, acid and base are equal.
Beyond this, the solution turns ${pH > 7 ? 'basic' : 'acidic'}.`
  );
}
  };

  const regenerateCurve = () => {
    if (!simulationRef.current) return;
    const volume = simulationRef.current.getCurrentVolume();
    const newData = simulationRef.current.generateCurveData(volume + 10);
    setChartData(newData);
  };
  
  const triggerRipple = (isNearEq) => {
    if (accessibilityMode) return;
    setRippleActive(true);
    setTimeout(() => setRippleActive(false), isNearEq ? 800 : 500);
  };

  const startColorTransition = (newColor, currentPH, prevPH) => {
    if (accessibilityMode) return;
    
    setTargetColor(newColor);
    const pHDelta = Math.abs(currentPH - prevPH);
    const transitionDuration = pHDelta > 2 ? 200 : 600;
    
    setColorTransitionActive(true);
    
    if (colorTransitionRef.current) {
      clearTimeout(colorTransitionRef.current);
    }
    
    colorTransitionRef.current = setTimeout(() => {
      setCurrentColor(newColor);
      setColorTransitionActive(false);
    }, transitionDuration);
  };

  const startTitration = () => {
    if (!pourControllerRef.current.startPour()) return;
    setIsRunning(true);
    setFinalStateExplanation(null);
    
    intervalRef.current = setInterval(() => {
      simulationRef.current.addVolume(CONSTANTS.AUTO_POUR_STEP_ML);
      updateDisplay();
      
      if (simulationRef.current.getCurrentVolume() <= CONSTANTS.MAX_VOLUME_ML) {
        const currentVol = simulationRef.current.getCurrentVolume();
        const pH = simulationRef.current.calculatePH();
        setChartData(prev => [...prev, { 
          volume: parseFloat(currentVol.toFixed(2)), 
          pH: parseFloat(pH.toFixed(2)) 
        }]);
      }
      
      if (simulationRef.current.getCurrentVolume() > CONSTANTS.MAX_VOLUME_ML) {
        stopTitration();
      }
    }, 100);
  };

  const pauseTitration = () => {
    if (!pourControllerRef.current.pause()) return;
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    regenerateCurve();
  };

  const resumeTitration = () => {
    if (!pourControllerRef.current.resume()) return;
    setIsRunning(true);
    
    intervalRef.current = setInterval(() => {
      simulationRef.current.addVolume(CONSTANTS.AUTO_POUR_STEP_ML);
      updateDisplay();
      
      if (simulationRef.current.getCurrentVolume() <= CONSTANTS.MAX_VOLUME_ML) {
        const currentVol = simulationRef.current.getCurrentVolume();
        const pH = simulationRef.current.calculatePH();
        setChartData(prev => [...prev, { 
          volume: parseFloat(currentVol.toFixed(2)), 
          pH: parseFloat(pH.toFixed(2)) 
        }]);
      }
      
      if (simulationRef.current.getCurrentVolume() > CONSTANTS.MAX_VOLUME_ML) {
        stopTitration();
      }
    }, 100);
  };

  const stopTitration = () => {
    if (!pourControllerRef.current.stop()) return;
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    regenerateCurve();
    
    const explanation = `Titration complete! Final pH: ${currentPH.toFixed(2)}. 
Stage: ${stage}. Volume added: ${volumeAdded.toFixed(1)} mL. 
${isNearEquivalence ? '🎯 You stopped very close to the equivalence point!' : ''}`;
    setFinalStateExplanation(explanation);
  };

  const addDrop = () => {
    simulationRef.current.addVolume(dropSize);
    updateDisplay();
    regenerateCurve();
  };

  const resetSimulation = () => {
    pauseTitration();
    pourControllerRef.current.reset();
    simulationRef.current = new SimulationEngine(acidConc, baseConc, acidVolume, acidConfig, baseConfig);
    
    const initialColor = visualsRef.current?.getFlaskColor(1.0) || '#E8F4F8';
    setCurrentColor(initialColor);
    setTargetColor(initialColor);
    setPreviousPH(1.0);
    setRippleActive(false);
    setColorTransitionActive(false);
    
    updateDisplay();
    regenerateCurve();
    setValidationError(null);
    setFinalStateExplanation(null);
  };

  const loadPreset = (presetKey) => {
    pauseTitration();
    pourControllerRef.current.reset();
    const preset = LAB_PRESETS[presetKey];
    setCurrentPreset(presetKey);
    setSelectedAcid(preset.acid);
    setSelectedBase(preset.base);
    setSelectedIndicator(preset.indicator);
    setAcidConc(preset.acidConc);
    setBaseConc(preset.baseConc);
    setAcidVolume(preset.acidVolume);
    setFinalStateExplanation(null);
  };

  const exportCSV = () => {
    const csv = ['Volume (mL),pH'];
    chartData.forEach(point => {
      csv.push(`${point.volume},${point.pH}`);
    });
    
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `titration_${selectedAcid}_${selectedBase}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    const experimentData = {
      metadata: {
        timestamp: new Date().toISOString(),
        acid: {
          type: selectedAcid,
          name: acidConfig.name,
          concentration: acidConc,
          volume: acidVolume
        },
        base: {
          type: selectedBase,
          name: baseConfig.name,
          concentration: baseConc
        },
        indicator: {
          type: selectedIndicator,
          name: indicatorConfig.name
        }
      },
      results: {
        finalPH: currentPH,
        stage: stage,
        volumeAdded: volumeAdded,
        equivalencePoint: acidConfig.equivalencePH
      },
      curveData: chartData
    };
    
    const blob = new Blob([JSON.stringify(experimentData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `titration_experiment_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportPDFReport = async () => {
  const report = document.getElementById('lab-report');
  if (!report) return;

  const canvas = await html2canvas(report);
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('p', 'mm', 'a4');
  pdf.addImage(imgData, 'PNG', 10, 10, 190, 0);
  pdf.save(`Titration_Report_${Date.now()}.pdf`);
};

  const saveCurrentExperiment = () => {
    if (savedExperiments.length >= 2) {
      alert('Maximum 2 experiments can be saved for comparison');
      return;
    }
    
    const experiment = {
      id: Date.now(),
      label: `${acidConfig.name.split('(')[0]} + ${baseConfig.name.split('(')[0]}`,
      acidType: selectedAcid,
      baseType: selectedBase,
      data: [...chartData],
      color: savedExperiments.length === 0 ? '#3B82F6' : '#EF4444',
      pattern: savedExperiments.length === 0 ? 'solid' : 'dashed'
    };
    
    setSavedExperiments(prev => [...prev, experiment]);
  };

  const clearComparisons = () => {
    setSavedExperiments([]);
    setCompareMode('none');
  };

  const generateQuiz = () => {
    const quizTypes = [
      {
        type: 'predict_ph',
        question: `What will the pH be when ${(volumeAdded / 2).toFixed(1)} mL of ${baseConfig.name} is added?`,
        getAnswer: () => {
          const tempSim = new SimulationEngine(acidConc, baseConc, acidVolume, acidConfig, baseConfig);
          tempSim.addVolume(volumeAdded / 2);
          return tempSim.calculatePH().toFixed(1);
        }
      },
      {
        type: 'identify_strength',
        question: `Based on the curve shape, is ${acidConfig.name} a strong or weak acid?`,
        getAnswer: () => acidConfig.strength
      },
      {
        type: 'equivalence_point',
        question: `At what pH is the equivalence point for this titration?`,
        getAnswer: () => acidConfig.equivalencePH.toFixed(1)
      }
    ];
    
    const quiz = quizTypes[Math.floor(Math.random() * quizTypes.length)];
    setCurrentQuiz({
      ...quiz,
      correctAnswer: quiz.getAnswer()
    });
    setQuizAnswer('');
    setQuizResult(null);
  };

  const checkQuizAnswer = () => {
    if (!currentQuiz) return;
    
    const userAnswer = quizAnswer.trim().toLowerCase();
    const correctAnswer = currentQuiz.correctAnswer.toString().toLowerCase();
    
    let isCorrect = false;
    if (currentQuiz.type === 'predict_ph' || currentQuiz.type === 'equivalence_point') {
      const userNum = parseFloat(userAnswer);
      const correctNum = parseFloat(correctAnswer);
      isCorrect = Math.abs(userNum - correctNum) < 0.5;
    } else {
      isCorrect = userAnswer === correctAnswer;
    }
    
    setQuizResult({
      correct: isCorrect,
      message: isCorrect 
        ? '✅ Correct! Great understanding!' 
        : `❌ Not quite. The correct answer is: ${currentQuiz.correctAnswer}`
    });
  };

  useEffect(() => {
    if (!accessibilityMode) return;
    
    const handleKeyPress = (e) => {
      if (e.key === 'p' && pourControllerRef.current.canStartPour()) {
        startTitration();
      } else if (e.key === ' ' && pourControllerRef.current.canPause()) {
        e.preventDefault();
        pauseTitration();
      } else if (e.key === 'r' && pourControllerRef.current.canResume()) {
        resumeTitration();
      } else if (e.key === 'd') {
        addDrop();
      } else if (e.key === 'Escape') {
        resetSimulation();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [accessibilityMode, pourState]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (colorTransitionRef.current) clearTimeout(colorTransitionRef.current);
    };
  }, []);

  const flaskColor = visualsRef.current?.getFlaskColor(currentPH) || '#E8F4F8';
  const flaskHeight = visualsRef.current?.getFlaskHeight(acidVolume + volumeAdded) || 0;
  const buretHeight = visualsRef.current?.getBuretHeight(volumeAdded) || 100;
  const phPosition = visualsRef.current?.getPHIndicatorPosition(currentPH) || 0;
  const displayColor = colorTransitionActive ? currentColor : flaskColor;

  const aiExplanation = aiTutorRef.current.getExplanation({
    pH: currentPH,
    stage,
    acidType: acidConfig,
    baseType: baseConfig,
    volumeAdded,
    isNearEq: isNearEquivalence
  });

  const chemistryInsight = aiTutorRef.current.getChemistryInsight(acidConfig, baseConfig, indicatorConfig);
  const ionCounts = simulationRef.current ? neutralizationExplainerRef.current.getIonCounts(simulationRef.current) : null;
  const ionExplanation = ionCounts ? neutralizationExplainerRef.current.getExplanationText(ionCounts, stage) : null;
  const controlsDisabled = pourState === POUR_STATES.POURING || pourState === POUR_STATES.STOPPED;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto" id="lab-report">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <FlaskConical className="w-10 h-10 text-blue-600" />
            Virtual Chemistry Lab v4.0
            <span className="text-sm bg-green-500 text-white px-2 py-1 rounded">Explain • Compare • Export</span>
            <span className={`text-sm px-3 py-1 rounded-full font-semibold ${
              acidConfig.strength === 'strong' && baseConfig.strength === 'strong' ? 'bg-green-500 text-white' :
              acidConfig.strength === 'weak' || baseConfig.strength === 'weak' ? 'bg-yellow-500 text-white' :
              'bg-red-500 text-white'
            }`}>
              {acidConfig.strength === 'strong' && baseConfig.strength === 'strong' ? 'Beginner' :
               acidConfig.strength === 'weak' || baseConfig.strength === 'weak' ? 'Intermediate' :
               'Advanced'}
            </span>
          </h1>
          <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800 text-center">
            🛡️ Virtual Lab Safety: Always wear protective eyewear and gloves when handling acids and bases in real labs.
          </div>
          <p className="text-gray-600">Interactive Titration Platform with Reaction Equations & Data Export</p>
        </div>

        {/* Quick Action Bar */}
        <div className="mb-6 bg-white rounded-lg shadow-lg p-4">
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => setShowReactionPanel(!showReactionPanel)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                showReactionPanel ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              📝 {showReactionPanel ? 'Hide' : 'Show'} Reactions
            </button>
            <button
               onClick={exportPDFReport}
               className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition"
            >
            📄 Generate Lab Report
            </button>
            <button
              onClick={saveCurrentExperiment}
              disabled={savedExperiments.length >= 2 || chartData.length === 0}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition disabled:opacity-50"
            >
              🔬 Save ({savedExperiments.length}/2)
            </button>
            {savedExperiments.length > 0 && (
              <button onClick={clearComparisons} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition">
                🗑️ Clear
              </button>
            )}
            <button
               onClick={() => setCompareMode('compare')}
               disabled={savedExperiments.length < 2}
               className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold disabled:opacity-50"
            >
              🔀 Compare
            </button>

            <button
              onClick={() => setCompareMode('merge')}
              disabled={savedExperiments.length < 2}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold disabled:opacity-50"
            >
               🔗 Merge
            </button>
            <button
              onClick={() => { setQuizMode(!quizMode); if (!quizMode) generateQuiz(); }}
              className={`px-4 py-2 rounded-lg font-semibold transition ${quizMode ? 'bg-yellow-500 text-white' : 'bg-gray-200'}`}
            >
              🎯 {quizMode ? 'Exit' : 'Quiz'}
            </button>
            <button
              onClick={() => setAccessibilityMode(!accessibilityMode)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${accessibilityMode ? 'bg-indigo-500 text-white' : 'bg-gray-200'}`}
            >
              ♿ {accessibilityMode ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Reaction Panel */}
        {showReactionPanel && (
          <div className="mb-6 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg shadow-lg p-6 border-2 border-cyan-200">
            <h3 className="text-xl font-bold mb-4 text-cyan-900">⚗️ Reaction Equations</h3>
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 border border-cyan-200">
                <div className="font-semibold text-gray-700 mb-2">Molecular Equation:</div>
                <div className="text-lg font-mono text-gray-800">{acidConfig.molecularEq(baseConfig.formula)}</div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-cyan-200">
                <div className="font-semibold text-gray-700 mb-2">Net Ionic Equation:</div>
                <div className="text-lg font-mono text-gray-800">{acidConfig.ionicEq}</div>
              </div>
              <div className="bg-cyan-100 rounded-lg p-4">
                <div className="font-semibold text-cyan-900 mb-2">💡 What's Happening:</div>
                <div className="text-gray-700">{acidConfig.explanation}</div>
              </div>
            </div>
          </div>
        )}

        {/* Quiz Panel */}
        {quizMode && currentQuiz && (
          <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg shadow-lg p-6 border-2 border-yellow-300">
            <h3 className="text-xl font-bold mb-4 text-yellow-900">🎯 Chemistry Challenge</h3>
            <div className="bg-white rounded-lg p-4 mb-4">
              <div className="font-semibold text-gray-800 mb-3">{currentQuiz.question}</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={quizAnswer}
                  onChange={(e) => setQuizAnswer(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && checkQuizAnswer()}
                  placeholder="Enter your answer..."
                  className="flex-1 px-3 py-2 border rounded"
                />
                <button onClick={checkQuizAnswer} className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded font-semibold">
                  Submit
                </button>
                <button onClick={generateQuiz} className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded font-semibold">
                  New
                </button>
              </div>
            </div>
            {quizResult && (
              <div className={`p-4 rounded-lg ${quizResult.correct ? 'bg-green-100 border-2 border-green-400' : 'bg-red-100 border-2 border-red-400'}`}>
                <div className="font-bold text-lg">{quizResult.message}</div>
              </div>
            )}
          </div>
        )}

        {/* Validation Error */}
        {validationError && (
          <div className="mb-6 bg-red-100 border-2 border-red-500 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⛔</span>
              <div>
                <div className="font-bold text-red-800">{validationError.error}</div>
                <div className="text-red-700">{validationError.action}</div>
              </div>
            </div>
          </div>
        )}

        {/* Warnings */}
        {warnings.length > 0 && (
          <div className="mb-6 bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚠️</span>
                <div className="font-bold text-yellow-800">{warnings.length} Warning{warnings.length > 1 ? 's' : ''}</div>
              </div>
              <button
                onClick={() => setShowWarningDetails(!showWarningDetails)}
                className="px-3 py-1 bg-yellow-200 hover:bg-yellow-300 rounded text-sm font-semibold"
              >
                {showWarningDetails ? 'Hide' : 'Show'}
              </button>
            </div>
            {showWarningDetails && (
              <div className="mt-3 space-y-2">
                {warnings.map((w, idx) => (
                  <div key={idx} className="p-3 bg-white rounded border border-yellow-300">
                    <div className="font-semibold text-yellow-800">{w.warning}</div>
                    {w.suggestion && <div className="text-sm text-gray-700 mt-1">💡 {w.suggestion}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Lab Presets */}
        <div className="mb-6 bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Beaker className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-gray-800">Select Lab Preset</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(LAB_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => loadPreset(key)}
                className={`p-3 rounded-lg border-2 transition text-left ${
                  currentPreset === key ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                <div className="font-semibold text-sm">{preset.name}</div>
                <div className="text-xs text-gray-600 mt-1">{preset.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className = "space-y-8">
         {/* ROW 1: Chemistry Setup */}
          <div className="grid grid-cols-1 gap-6">
            {/* Chemistry Selection */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Chemistry Setup</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Acid Type</label>
                  <select
                    value={selectedAcid}
                    onChange={(e) => setSelectedAcid(e.target.value)}
                    disabled={controlsDisabled}
                    className="w-full p-2 border rounded disabled:bg-gray-100"
                  >
                    {Object.entries(ACID_CONFIGS).map(([key, config]) => (
                      <option key={key} value={key}>{config.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">{acidConfig.description}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Base Type</label>
                  <select
                    value={selectedBase}
                    onChange={(e) => setSelectedBase(e.target.value)}
                    disabled={controlsDisabled}
                    className="w-full p-2 border rounded disabled:bg-gray-100"
                  >
                    {Object.entries(BASE_CONFIGS).map(([key, config]) => (
                      <option key={key} value={key}>{config.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">{baseConfig.description}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Indicator</label>
                  <select
                    value={selectedIndicator}
                    onChange={(e) => setSelectedIndicator(e.target.value)}
                    disabled={pourState === POUR_STATES.POURING}
                    className="w-full p-2 border rounded disabled:bg-gray-100"
                  >
                    {Object.entries(INDICATOR_CONFIGS).map(([key, config]) => (
                      <option key={key} value={key}>{config.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">{indicatorConfig.description}</p>
                </div>
              </div>
            </div>
          </div>  
          
          {/* Indicator Suitability Check */}
          <div className={`p-4 rounded-lg border-2 ${
            Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2
              ? 'bg-green-50 border-green-400 text-green-800'
              : 'bg-yellow-50 border-yellow-400 text-yellow-800'
          }`}
          title={Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2
            ? 'This indicator will show a clear color change at the equivalence point'
            : 'This indicator may not provide accurate results - consider choosing a different one'
          }>
            <div className="flex items-center gap-2">
              <span className="text-lg">
                {Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2 ? '✅' : '⚠️'}
              </span>
              <div>
                <div className="font-semibold">
                  {Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2
                    ? 'Suitable Indicator'
                    : 'Indicator May Not Be Ideal'}
                </div>
                <div className="text-sm">
                  Equivalence pH: {acidConfig.equivalencePH.toFixed(1)} | 
                  Indicator range: {indicatorConfig.transitionRange[0]}-{indicatorConfig.transitionRange[1]}
                </div>
                {Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) >= 2 && (
                  <div className="text-sm mt-1 text-yellow-700">
                    ⚠️ Color change may not be visible at equivalence point
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ROW 2: Concentrations + Pour Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Concentrations */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Concentrations (M)</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Acid: {acidConc.toFixed(2)}</label>
                  <input type="range" min="0.01" max="1" step="0.01" value={acidConc} onChange={(e) => setAcidConc(parseFloat(e.target.value))} disabled={controlsDisabled} className="w-full disabled:opacity-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Base: {baseConc.toFixed(2)}</label>
                  <input type="range" min="0.01" max="1" step="0.01" value={baseConc} onChange={(e) => setBaseConc(parseFloat(e.target.value))} disabled={controlsDisabled} className="w-full disabled:opacity-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Acid Volume: {acidVolume} mL</label>
                  <input type="range" min="10" max="100" step="5" value={acidVolume} onChange={(e) => setAcidVolume(parseFloat(e.target.value))} disabled={controlsDisabled} className="w-full disabled:opacity-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Drop Size: {dropSize} mL</label>
                  <input type="range" min="0.1" max="5" step="0.1" value={dropSize} onChange={(e) => setDropSize(parseFloat(e.target.value))} disabled={pourState === POUR_STATES.POURING} className="w-full disabled:opacity-50" />
                </div>
              </div>
            </div>
            <div>
              {/* Pour Controls */}
              <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Pour Controls</h3>
              <div className="mb-4 p-3 bg-gray-100 rounded text-center">
                <div className="text-sm text-gray-600">Status</div>
                <div className={`text-lg font-bold ${
                  pourState === POUR_STATES.POURING ? 'text-green-600' :
                  pourState === POUR_STATES.PAUSED ? 'text-yellow-600' :
                  pourState === POUR_STATES.STOPPED ? 'text-red-600' : 'text-gray-600'
                }`}>{pourControllerRef.current.getStateLabel()}</div>
              </div>
              
              <div className="space-y-3">
                {pourState === POUR_STATES.IDLE && (
                  <button onClick={startTitration} className="w-full py-3 px-4 rounded-lg font-semibold bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2 transition">
                    <Play className="w-5 h-5" /> Start
                  </button>
                )}
                {pourState === POUR_STATES.POURING && (
                  <button onClick={pauseTitration} className="w-full py-3 px-4 rounded-lg font-semibold bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center gap-2 transition">
                    <Pause className="w-5 h-5" /> Pause
                  </button>
                )}
                {pourState === POUR_STATES.PAUSED && (
                  <button onClick={resumeTitration} className="w-full py-3 px-4 rounded-lg font-semibold bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2 transition">
                    <Play className="w-5 h-5" /> Resume
                  </button>
                )}
                {(pourState === POUR_STATES.POURING || pourState === POUR_STATES.PAUSED) && (
                  <button onClick={stopTitration} className="w-full py-3 px-4 rounded-lg font-semibold bg-red-500 hover:bg-red-600 text-white flex items-center justify-center gap-2 transition">
                    <Droplet className="w-5 h-5" /> Stop
                  </button>
                )}
                {pourState !== POUR_STATES.POURING && pourState !== POUR_STATES.STOPPED && (
                  <button onClick={addDrop} className="w-full py-3 px-4 rounded-lg font-semibold bg-blue-500 hover:bg-blue-600 text-white transition">
                    Add Drop
                  </button>
                )}
                <button onClick={resetSimulation} disabled={pourState === POUR_STATES.POURING} className="w-full py-3 px-4 rounded-lg font-semibold bg-gray-500 hover:bg-gray-600 text-white flex items-center justify-center gap-2 transition disabled:opacity-50">
                  <RotateCcw className="w-5 h-5" /> Reset
                </button>
              </div>
              </div>
                {/* Status */}
              <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Current Status</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">pH:</span>
                  <span className="text-2xl font-bold text-blue-600">{currentPH.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Stage:</span>
                  <span className={`px-3 py-1 rounded-full font-semibold ${
                    stage === 'Acidic' ? 'bg-red-100 text-red-700' :
                    stage === 'Neutral' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                  }`}>{stage}</span>
                </div>
                <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-700">
                  {stage === 'Acidic' ? 'Excess H⁺ ions dominate - solution is acidic' :
                   stage === 'Neutral' ? 'Acid and base are neutralizing each other' :
                   'Excess OH⁻ ions dominate - solution is basic'}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Volume:</span>
                  <span className="font-semibold">{volumeAdded.toFixed(1)} mL</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">To Equivalence:</span>
                  <span className="font-semibold text-blue-600">
                    ≈ {Math.max(0, ((acidConc * acidVolume) / baseConc - volumeAdded).toFixed(1))} mL (est.)
                  </span>
                </div>
                {isNearEquivalence && (
                  <div className="mt-3 p-2 bg-yellow-100 border-2 border-yellow-400 rounded animate-pulse">
                    <div className="text-yellow-800 font-bold text-sm text-center">⚡ NEAR EQUIVALENCE!</div>
                  </div>
                )}
              </div>
              </div>
            </div> 
          </div> 
          {/* ROW 3: Visualization */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* pH Scale */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">pH Scale</h3>
              <div className="relative h-12 bg-gradient-to-r from-red-500 via-green-500 to-blue-500 rounded-lg">
                <div className="absolute top-0 w-1 h-full bg-black transition-all duration-300" style={{ left: `${phPosition}%` }}>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white px-2 py-1 rounded text-sm font-bold">
                    {currentPH.toFixed(1)}
                  </div>
                </div>
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-600">
                <span>0 (Acidic)</span>
                <span>7 (Neutral)</span>
                <span>14 (Basic)</span>
              </div>
            
            <div className="mt-4 p-3 rounded-lg border text-center
  ${phChangeRate === 'rapid'
    ? 'bg-red-100 border-red-400 text-red-800 animate-pulse'
    : 'bg-green-100 border-green-400 text-green-800'}
">
  {phChangeRate === 'rapid'
    ? '⚠️ Rapid pH change — Equivalence Region'
    : 'ℹ️ pH changing gradually'}
</div>
<div className="mt-2 text-sm text-gray-700 text-center">
  📌 Current Zone: <b>{getPHZone()}</b>
</div>
            {/* pH Zone Indicator */}
<div
  className={`mt-4 text-center text-sm font-semibold rounded-lg p-2 ${
    isNearEquivalence
      ? 'bg-yellow-100 text-yellow-800 border border-yellow-400'
      : currentPH < 6
      ? 'bg-red-100 text-red-700 border border-red-300'
      : currentPH > 8
      ? 'bg-blue-100 text-blue-700 border border-blue-300'
      : 'bg-green-100 text-green-700 border border-green-300'
  }`}
>
  📌 Current Zone: {getPHZone()}
</div>
            </div>
              {/* Flask Visualization */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Apparatus</h3>
              <div className="flex justify-center items-start gap-8">
                {/* Buret */}
                <div className="relative">
                  <div className="w-16 h-64 bg-gray-200 rounded-lg relative overflow-hidden border-2 border-gray-400">
                    <div 
                      className="absolute bottom-0 w-full transition-all duration-300"
                      style={{ height: `${buretHeight}%`, backgroundColor: baseConfig.defaultColor }}
                    />
                  </div>
                  <p className="text-center text-sm mt-2 text-gray-600">Buret</p>
                </div>

                {/* Flask */}
                <div className="relative">
                  <div className="w-32 h-64 relative">
                    <div className="absolute bottom-0 w-full h-48 bg-gray-200 rounded-b-full border-4 border-gray-400 overflow-hidden">
                      <div 
                        className="absolute bottom-0 w-full"
                        style={{ 
                          height: `${Math.min(flaskHeight, 100)}%`,
                          backgroundColor: displayColor,
                          transition: colorTransitionActive ? 'background-color 0.6s ease-out' : 'none'
                        }}
                      />
                    </div>
                    <div className="absolute top-0 w-20 h-20 bg-gray-200 border-4 border-gray-400 mx-auto left-0 right-0 rounded-t-lg" />
                  </div>
                  <p className="text-center text-sm mt-2 text-gray-600">Flask</p>
                </div>
              </div>
            </div>
            {/* Right Panel - Graph */}
             <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4 text-gray-800">
              Titration Curve
              {savedExperiments.length > 0 && <span className="text-sm ml-2 text-gray-600">({savedExperiments.length + 1} exp.)</span>}
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="volume" label={{ value: 'Volume (mL)', position: 'insideBottom', offset: -5 }} type="number" domain={[0, 'auto']} />
                <YAxis domain={[0, 14]} label={{ value: 'pH', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <ReferenceLine y={acidConfig.equivalencePH} stroke="green" strokeDasharray="3 3" label={`Eq. (${acidConfig.equivalencePH.toFixed(1)})`} />
                
                {savedExperiments.map((exp, idx) => (
                  <Line 
                    key={exp.id}
                    data={exp.data}
                    type="monotone" 
                    dataKey="pH" 
                    stroke={exp.color}
                    strokeWidth={2}
                    strokeDasharray={exp.pattern === 'dashed' ? '5 5' : '0'}
                    dot={false}
                    isAnimationActive={false}
                    name={exp.label}
                  />
                ))}
                
                <Line 
                  data={chartData}
                  type="monotone" 
                  dataKey="pH" 
                  stroke={savedExperiments.length > 0 ? '#10B981' : '#3B82F6'}
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                  name="Current"
                />
              </LineChart>
            </ResponsiveContainer>

            {/* Graph Insight Labels */}
            <div className="mt-4 flex gap-4">
              <div className="flex-1 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                <div className="font-semibold text-blue-800">Flat Region</div>
                <div className="text-blue-700">Buffer region - pH resists change</div>
              </div>
              <div className="flex-1 p-3 bg-red-50 border border-red-200 rounded text-sm">
                <div className="font-semibold text-red-800">Steep Region</div>
                <div className="text-red-700">Equivalence point - rapid pH change</div>
              </div>
            </div>

            {savedExperiments.length > 0 && (
              <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                <div className="font-semibold text-sm mb-2">Comparison:</div>
                <div className="space-y-1 text-sm">
                  {savedExperiments.map((exp, idx) => (
                    <div key={exp.id} className="flex items-center gap-2">
                      <div className="w-8 h-0.5" style={{ backgroundColor: exp.color, borderTop: exp.pattern === 'dashed' ? '2px dashed' : 'none' }} />
                      <span>{exp.label}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-1 rounded" style={{ backgroundColor: savedExperiments.length > 0 ? '#10B981' : '#3B82F6' }} />
                    <span className="font-semibold">Current</span>
                  </div>
                </div>
              </div>
            )}

            {beginnerMode && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Curve Shape:</strong> {acidConfig.strength === "weak" 
                    ? "Notice the buffer region (gradual slope) before the equivalence point. Weak acids resist pH change!" 
                    : "Sharp vertical jump at equivalence! Strong acid-strong base titrations have steep curves."}
                </p>
              </div>
            )}

            {isNearEquivalence && (
              <div className="mt-4 p-4 bg-yellow-100 border-2 border-yellow-400 rounded-lg animate-pulse">
                <h4 className="font-bold text-yellow-800 mb-2">🎯 Equivalence Point Assistant</h4>
                <p className="text-sm text-yellow-700">
                  You're near the equivalence point (pH ≈ {acidConfig.equivalencePH.toFixed(1)})! 
                  pH changes rapidly here because all the acid has been neutralized, and any extra base causes a sharp increase in pH.
                </p>
              </div>
            )}
            </div>
            {/* Center Panel */}
            <div className="space-y-4">
            {compareMode !== 'none' && savedExperiments.length === 2 && (
            <div className="bg-white rounded-lg shadow-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                {compareMode === 'compare'
                   ? '🔀 Side-by-Side Comparison'
                   : '🔗 Merged Titration Curves'}
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="volume"
                    label={{ value: 'Volume (mL)', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis
                    domain={[0, 14]}
                    label={{ value: 'pH', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip />
                  {savedExperiments.map(exp => (
                  <Line
                    key={exp.id}
                    data={exp.data}
                    dataKey="pH"
                    stroke={exp.color}
                    strokeWidth={2}
            strokeDasharray={
              compareMode === 'merge' && exp.pattern === 'dashed'
                ? '6 4'
                : '0'
            }
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>

    {/* Comparison Explanation */}
    <div className="mt-4 p-3 bg-gray-50 rounded border">
      <h4 className="font-semibold text-gray-800 mb-2">Key Differences:</h4>
      <ul className="text-sm text-gray-700 space-y-1">
        <li><strong>Before equivalence:</strong> pH changes gradually due to buffer action</li>
        <li><strong>At equivalence:</strong> Sharp pH jump when all acid is neutralized</li>
        <li><strong>After equivalence:</strong> pH rises slowly with excess base</li>
      </ul>
    </div>
  </div>
)}
            

          


            
            </div>
          </div> 
          {/* ROW 4: Explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className = "space-y-4">
              {/* AI Tutor */}
              {beginnerMode && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg shadow-lg p-6 border-2 border-purple-200">
                <h3 className="text-lg font-bold mb-2 text-purple-800 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" /> AI Tutor
                </h3>
                <p className="text-gray-700 leading-relaxed">{aiExplanation}</p>
              </div>
              )}
              {/* Chemistry Insight */}
            <div className="bg-blue-50 rounded-lg shadow-lg p-4 border-2 border-blue-200">
              <p className="text-sm text-gray-700">{chemistryInsight}</p>
            </div>
              {/* Learning Modes */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4 text-gray-800">Learning Modes</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setBeginnerMode(!beginnerMode)}
                  className={`w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                    beginnerMode ? 'bg-purple-500 hover:bg-purple-600 text-white' : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                  }`}
                >
                  <BookOpen className="w-5 h-5" /> AI Tutor: {beginnerMode ? 'ON' : 'OFF'}
                </button>
                <button
                  onClick={() => setShow1to1Mode(!show1to1Mode)}
                  className={`w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${
                    show1to1Mode ? 'bg-indigo-500 hover:bg-indigo-600 text-white' : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                  }`}
                >
                  <Sparkles className="w-5 h-5" /> 1:1 Mode: {show1to1Mode ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
            </div> 
            <div className = "space-y-4">
              {/* 1:1 Visualization */}
              {show1to1Mode && ionCounts && (
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg shadow-lg p-6 border-2 border-indigo-300">
                <h3 className="text-lg font-bold mb-3 text-indigo-800">1:1 Neutralization</h3>
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between"><span className="text-sm">H⁺ ions:</span><span className="font-mono font-bold text-red-600">{ionCounts.H_initial}</span></div>
                  <div className="flex justify-between"><span className="text-sm">OH⁻ ions:</span><span className="font-mono font-bold text-blue-600">{ionCounts.OH_added}</span></div>
                  <div className="border-t-2 border-indigo-200 my-2"></div>
                  <div className="flex justify-between"><span className="text-sm">Pairs (H₂O):</span><span className="font-mono font-bold text-green-600">{ionCounts.pairs}</span></div>
                  <div className="flex justify-between"><span className="text-sm">Excess H⁺:</span><span className="font-mono font-bold text-red-600">{ionCounts.H_excess}</span></div>
                  <div className="flex justify-between"><span className="text-sm">Excess OH⁻:</span><span className="font-mono font-bold text-blue-600">{ionCounts.OH_excess}</span></div>
                </div>
                <div className="p-3 bg-white rounded border border-indigo-200 text-sm">
                  <div className="whitespace-pre-line text-gray-700">{ionExplanation}</div>
                </div>
              </div>
              )}
              {finalStateExplanation && (
              <div className="bg-green-50 rounded-lg shadow-lg p-6 border-2 border-green-300">
                <h3 className="text-lg font-bold mb-2 text-green-800">✅ Complete</h3>
                <p className="text-gray-700 whitespace-pre-line">{finalStateExplanation}</p>
              </div>
              )}
            </div>
          </div>  
        </div>

        {/* Run Summary Card */}
        <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 text-gray-800">📊 Run Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Acid</h4>
              <p>{acidConfig.name} ({acidConc.toFixed(2)} M)</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Base</h4>
              <p>{baseConfig.name} ({baseConc.toFixed(2)} M)</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Final pH</h4>
              <p>{currentPH.toFixed(2)}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Volume Added</h4>
              <p>{volumeAdded.toFixed(1)} mL</p>
            </div>
            <div className="md:col-span-2">
              <h4 className="font-semibold text-gray-700 mb-2">Indicator</h4>
              <p>{indicatorConfig.name} - {Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2 ? "OK" : "Warning"}</p>
            </div>
            <div className="md:col-span-2">
              <h4 className="font-semibold text-gray-700 mb-2">Confidence Score</h4>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round((isNearEquivalence ? 50 : 0) + (Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2 ? 50 : 0))}%
                </div>
                <div className="text-sm text-gray-600">
                  ({isNearEquivalence ? 'Near eq. + ' : ''}{Math.abs(acidConfig.equivalencePH - indicatorConfig.transitionRange[0]) < 2 ? 'Good indicator' : 'Poor indicator'})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
         {beginnerMode && (
  <>
    <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-bold mb-3 text-gray-800">
        🧪 Understanding Your Experiment
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="p-3 bg-red-50 rounded">
          <strong className="text-red-700">Acid:</strong>
          <p className="text-gray-600 mt-1">
            <strong>{acidConfig.name}</strong> is a {acidConfig.strength} acid.
            {acidConfig.strength === "strong"
              ? " It completely dissociates in water, releasing all H⁺ ions."
              : " It partially dissociates, creating a buffer region."}
          </p>
        </div>

        <div className="p-3 bg-blue-50 rounded">
          <strong className="text-blue-700">Base:</strong>
          <p className="text-gray-600 mt-1">
            <strong>{baseConfig.name}</strong> is a {baseConfig.strength} base.
            {baseConfig.strength === "strong"
              ? " It completely dissociates to OH⁻ ions."
              : " It accepts protons gradually."}
          </p>
        </div>

        <div className="p-3 bg-purple-50 rounded">
          <strong className="text-purple-700">Indicator:</strong>
          <p className="text-gray-600 mt-1">
            <strong>{indicatorConfig.name}</strong> changes color between pH{" "}
            {indicatorConfig.transitionRange[0]}–{indicatorConfig.transitionRange[1]}.
            {Math.abs(
              acidConfig.equivalencePH - indicatorConfig.transitionRange[0]
            ) < 2
              ? " Perfect match!"
              : " May not be ideal."}
          </p>
        </div>
      </div>
    </div>

    {/* Learning Outcome Panel */}
    <div className="mt-6 bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
      <h3 className="text-lg font-bold mb-3 text-blue-800">
        🎓 Learning Outcomes
      </h3>
      <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
        <li>Understanding equivalence point and neutralization</li>
        <li>Importance of indicator selection for accurate results</li>
        <li>Interpreting titration curve shapes and regions</li>
        <li>Relationship between pH change and solution composition</li>
      </ul>
    </div>
  </>
)}
      </div>
    </div>
    
  );
}

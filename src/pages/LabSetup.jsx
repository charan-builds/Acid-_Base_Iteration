import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LabSetup() {
  const navigate = useNavigate();

  const [labType, setLabType] = useState('beginner');
  const [comparison, setComparison] = useState('none');
  const [mode, setMode] = useState('guided');

  const startExperiment = () => {
    navigate('/experiment', {
      state: { labType, comparison, mode }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-xl">
        <h1 className="text-2xl font-bold mb-6 text-center">
          🧪 Virtual Chemistry Lab – Setup
        </h1>

        <div className="space-y-4">
          <div>
            <label className="font-semibold">Lab Type</label>
            <select className="w-full p-2 border rounded" value={labType}
              onChange={(e) => setLabType(e.target.value)}>
              <option value="beginner">Beginner Lab</option>
              <option value="weak-strong">Weak vs Strong</option>
              <option value="custom">Custom Lab</option>
            </select>
          </div>

          <div>
            <label className="font-semibold">Comparison</label>
            <select className="w-full p-2 border rounded" value={comparison}
              onChange={(e) => setComparison(e.target.value)}>
              <option value="none">No Comparison</option>
              <option value="side">Side-by-Side</option>
              <option value="merge">Merged Curves</option>
            </select>
          </div>

          <div>
            <label className="font-semibold">Learning Mode</label>
            <select className="w-full p-2 border rounded" value={mode}
              onChange={(e) => setMode(e.target.value)}>
              <option value="guided">Beginner (AI Guided)</option>
              <option value="manual">Advanced (Manual)</option>
            </select>
          </div>

          <button
            onClick={startExperiment}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold mt-4"
          >
            ▶ Start Experiment
          </button>
        </div>
      </div>
    </div>
  );
}
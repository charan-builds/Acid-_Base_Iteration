import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LabSetup from './pages/LabSetup';
import Experiment from './pages/Experiment';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LabSetup />} />
        <Route path="/experiment" element={<Experiment />} />
      </Routes>
    </BrowserRouter>
  );
}
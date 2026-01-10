import { useLocation } from 'react-router-dom';
import TitrationVisualizer from '../components/TitrationVisualizer';

export default function Experiment() {
  const { state } = useLocation();

  return (
    <TitrationVisualizer
      labType={state?.labType}
      comparison={state?.comparison}
      mode={state?.mode}
    />
  );
}
import { ControlPanel } from './components/ControlPanel';
import { KayakCanvas } from './components/KayakCanvas';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Weather Cocking Explorer</h1>
        <p>Interactive Sea Kayak Physics Simulator</p>
      </header>
      <main className="app-main">
        <ControlPanel />
        <KayakCanvas />
      </main>
    </div>
  );
}

export default App;

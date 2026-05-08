import type { FC } from 'react';
import { useKayakStore } from '../store/useKayakStore';
import { Wind, Navigation, Anchor, Settings, Eye } from 'lucide-react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  unit?: string;
}

const Slider: FC<SliderProps> = ({ label, value, min, max, step, onChange, unit = '' }) => (
  <div className="slider-container">
    <div className="slider-header">
      <label>{label}</label>
      <span>{value.toFixed(1)}{unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);

export const ControlPanel: FC = () => {
  const { state, updateState } = useKayakStore();

  return (
    <div className="control-panel">
      <h2>Simulation Controls</h2>
      
      <div className="control-group">
        <h3><Wind size={18} /> Environment</h3>
        <Slider label="Wind Speed" value={state.windSpeed} min={0} max={30} step={1} onChange={(v) => updateState({ windSpeed: v })} unit="kts" />
        <Slider label="Wind Angle" value={state.windAngle} min={0} max={Math.PI * 2} step={0.1} onChange={(v) => updateState({ windAngle: v })} unit="rad" />
      </div>

      <div className="control-group">
        <h3><Navigation size={18} /> Paddler Input</h3>
        <Slider label="Paddle Speed" value={state.paddleSpeed} min={0} max={10} step={0.1} onChange={(v) => updateState({ paddleSpeed: v })} unit="kts" />
        <Slider label="Edging (L/R)" value={state.edging} min={-1} max={1} step={0.1} onChange={(v) => updateState({ edging: v })} />
        <div className="slider-container">
          <div className="slider-header">
            <label>Stroke Range (Stern to Bow)</label>
            <span>{state.strokeMin.toFixed(1)} to {state.strokeMax.toFixed(1)}</span>
          </div>
          <div className="dual-slider">
            <input 
              type="range" 
              min={-1} 
              max={1} 
              step={0.1} 
              value={state.strokeMin} 
              onChange={(e) => updateState({ strokeMin: Math.min(parseFloat(e.target.value), state.strokeMax - 0.1) })} 
            />
            <input 
              type="range" 
              min={-1} 
              max={1} 
              step={0.1} 
              value={state.strokeMax} 
              onChange={(e) => updateState({ strokeMax: Math.max(parseFloat(e.target.value), state.strokeMin + 0.1) })} 
            />
          </div>
        </div>
      </div>

      <div className="control-group">
        <h3><Anchor size={18} /> Boat Trim</h3>
        <Slider label="Skeg Deployment" value={state.skegDeployment} min={0} max={1} step={0.1} onChange={(v) => updateState({ skegDeployment: v })} />
        <Slider label="Gear Load (Stern to Bow)" value={state.gearLoad} min={-1} max={1} step={0.1} onChange={(v) => updateState({ gearLoad: v })} />
      </div>

      <div className="control-group">
        <h3><Settings size={18} /> Boat Specs</h3>
        
        <div className="slider-container">
          <div className="slider-header">
            <label>Load Preset</label>
          </div>
          <select 
            onChange={(e) => {
              if (e.target.value !== 'custom') {
                const presets: Record<string, { length: number, width: number, chine: number, keel: number }> = {
                  tempest165: { length: 16.5, width: 0.55, chine: 0.4, keel: 0.5 },
                  tempest170: { length: 17.0, width: 0.56, chine: 0.4, keel: 0.5 },
                  tsunami145: { length: 14.5, width: 0.62, chine: 0.8, keel: 0.8 },
                };
                updateState(presets[e.target.value]);
                e.target.value = 'custom';
              }
            }}
            defaultValue="custom"
            style={{ 
              width: '100%', 
              padding: '0.5rem', 
              background: 'rgba(0,0,0,0.3)', 
              color: 'var(--text-primary)', 
              border: '1px solid var(--border)', 
              borderRadius: '4px',
              fontFamily: 'inherit',
              marginBottom: '1rem'
            }}
          >
            <option value="custom">-- Select a Kayak Model --</option>
            <option value="tempest165">Wilderness Systems Tempest 165</option>
            <option value="tempest170">Wilderness Systems Tempest 170</option>
            <option value="tsunami145">Wilderness Systems Tsunami 145</option>
          </select>
        </div>

        <Slider label="Length" value={state.length} min={10} max={22} step={0.5} onChange={(v) => updateState({ length: v })} unit="ft" />
        <Slider label="Width" value={state.width} min={0.4} max={1.0} step={0.05} onChange={(v) => updateState({ width: v })} unit="m" />
        <Slider label="Chine Hardness" value={state.chine} min={0} max={1} step={0.1} onChange={(v) => updateState({ chine: v })} />
        <Slider label="Keel Depth" value={state.keel} min={0} max={1} step={0.1} onChange={(v) => updateState({ keel: v })} />
      </div>

      <div className="control-group">
        <h3><Eye size={18} /> Visuals</h3>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.9rem' }}>
          <input 
            type="checkbox" 
            checked={state.showLabels} 
            onChange={(e) => updateState({ showLabels: e.target.checked })} 
            style={{ accentColor: 'var(--accent)', width: '16px', height: '16px' }}
          />
          Show Text Labels
        </label>
      </div>
    </div>
  );
};

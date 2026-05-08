import { create } from 'zustand';
import { calculateHydrodynamics, type KayakState, type PhysicsForces } from '../lib/physics';

interface KayakStore {
  state: KayakState;
  forces: PhysicsForces;
  updateState: (updates: Partial<KayakState>) => void;
}

const initialState: KayakState = {
  length: 16.0,
  width: 0.6,
  chine: 0.5,
  keel: 0.5,
  paddleSpeed: 5.0,
  windSpeed: 10.0,
  windAngle: Math.PI / 2, // 90 degrees (from the side)
  skegDeployment: 0.0,
  gearLoad: 0.0,
  edging: 0.0,
  strokeMin: -0.5,
  strokeMax: 0.5,
  showLabels: true,
};

export const useKayakStore = create<KayakStore>((set) => ({
  state: initialState,
  forces: calculateHydrodynamics(initialState),
  updateState: (updates) => set((store) => {
    const newState = { ...store.state, ...updates };
    return {
      state: newState,
      forces: calculateHydrodynamics(newState),
    };
  }),
}));

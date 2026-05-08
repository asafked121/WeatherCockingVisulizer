# Weather Cocking Explorer 🛶💨

**Interactive Sea Kayak Physics Simulator**

A real-time, interactive 2D physics simulation built with React and TypeScript to help kayakers understand the complex hydrodynamic and aerodynamic forces that cause **weather cocking**—the tendency of a watercraft to turn into the wind.

## 🌟 Overview

In sea kayaking, maintaining a straight course in windy conditions can be challenging. Weather cocking occurs when wind presses against the kayak, but because the kayak's Center of Lateral Resistance (CLR) shifts forward while moving (bow pinning), the stern is pushed downwind, causing the bow to turn *into* the wind.

This simulator allows you to interactively adjust environmental conditions, kayak design parameters, and paddling technique to visualize how these factors interact to create rotational torque on the boat.

## 🚀 Features

- **Real-Time Physics Engine:** Accurately models the interaction between paddle speed, wind forces, and hull dynamics.
- **Dynamic Pivot Point (CLR):** Visualizes how the center of lateral resistance shifts based on forward speed (bow pinning), skeg deployment, and gear loading.
- **Interactive Controls:**
  - **Environment:** Adjust Wind Speed and Wind Angle.
  - **Paddler:** Modify Paddle Speed, Edging (hull carving), and Paddle Stroke ranges (sweep strokes).
  - **Boat Configuration:** Tune Skeg Deployment, Gear Load distribution, and hull characteristics (Length, Width, Chine, Keel).
- **Manual Override:** Click and drag the kayak to manually rotate it and observe how the environmental forces immediately resume control upon release.
- **Visual Feedback:** Provides clear, on-screen visual indicators for stroke range, wind direction, torque forces, and text labels for analytical learning.

## 🛠 Tech Stack

- **Framework:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **State Management:** [Zustand](https://zustand-demo.pmnd.rs/) for performant, centralized simulation state.
- **Icons:** [Lucide React](https://lucide.dev/)
- **Styling:** Custom CSS with a responsive layout.

## 🧮 How the Physics Work

The core physics engine (`src/lib/physics.ts`) calculates the net rotational torque on the kayak by summing three main forces:

1. **Wind Torque (`torqueWind`):** Calculated based on the relative wind angle, wind speed, and the dynamic pivot point (CLR). 
2. **Edging Torque (`torqueEdge`):** Simulates asymmetrical hull carving. Leaning the kayak creates a turning force proportional to paddle speed and hull chine.
3. **Paddle Torque (`torquePaddle`):** Models the turning effect of off-center paddle strokes (sweep strokes). Modifying the stroke range shifts the center of effort, creating rotational force.

The **Pivot Point (CLR)** is dynamic:
- **Speed:** Faster paddling shifts the CLR forward (bow pinning).
- **Skeg:** Deploying the skeg adds drag at the stern, pulling the CLR backward.
- **Gear Load:** Shifting weight forward or backward moves the baseline CLR.
- **Keel:** A pronounced keel resists lateral shifts in the CLR.

## 💻 Running Locally

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/asafked121/WeatherCockingVisulizer.git
   cd "Weather cocking"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173` (or the port provided by Vite).

### Building for Production

To create a production build:
```bash
npm run build
```
The optimized files will be output to the `dist` directory.

## 🤝 Contributing

Contributions are welcome! Whether it's adding new hull types, refining the physics constants, or improving the visual rendering, feel free to fork the repository and submit a pull request.

## 📄 License

This project is open-source and available under standard open-source terms. See the repository for more details.

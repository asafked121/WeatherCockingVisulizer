export interface KayakState {
  length: number;         // e.g. 15.0 to 18.0
  width: number;          // e.g. 0.5 to 1.0
  chine: number;          // Range: 0.0 (soft) to 1.0 (hard)
  keel: number;           // Range: 0.0 (flat) to 1.0 (pronounced)
  paddleSpeed: number;    // Range: 0.0 to 10.0
  windSpeed: number;      // Range: 0.0 to 30.0
  windAngle: number;      // Range: 0 to 2*PI radians
  skegDeployment: number; // Range: 0.0 (up) to 1.0 (down)
  gearLoad: number;       // Range: -1.0 (stern heavy) to 1.0 (bow heavy)
  edging: number;         // Range: -1.0 (left) to 1.0 (right)
  strokeMin: number;      // Range: -1.0 (rear) to 1.0 (front)
  strokeMax: number;      // Range: -1.0 (rear) to 1.0 (front)
  showLabels: boolean;    // Toggle for text labels
}

export interface PhysicsForces {
  finalPivotY: number;    // The Center of Lateral Resistance (-1.0 to 1.0)
  torqueWind: number;     // Rotational force from wind
  torqueEdge: number;     // Rotational force from hull carving
  torquePaddle: number;   // Rotational force from sweep strokes
  netTorque: number;      // Sum of all torques
}

export function calculateHydrodynamics(state: KayakState, boatHeadingRad: number = 0): PhysicsForces {
  const {
    paddleSpeed,
    windSpeed,
    windAngle,
    skegDeployment,
    gearLoad,
    edging,
    strokeMin,
    strokeMax,
    length,
    width,
    chine,
    keel
  } = state;

  const hullWindConstant = 0.05 * length;
  const edgeCarveConstant = 0.02 * (1 + chine);
  const paddleSweepConstant = 0.03 / Math.max(0.1, width); // avoid div by 0

  // Pivot Point (CLR): The pivot point shifts toward the bow (+Y) based on paddleSpeed
  // (simulating bow pinning). It shifts toward the stern (-Y) based on 
  // skegDeployment * paddleSpeed (skeg drag requires speed). 
  // Offset this base pivot with the static gearLoad. 
  
  // The keel tends to resist lateral shifts, so we'll scale the speed effects by (1 - keel*0.3).
  const keelFactor = Math.max(0.1, 1.0 - keel * 0.3);
  
  const forwardShift = paddleSpeed * 0.08 * keelFactor;
  const skegShift = skegDeployment * paddleSpeed * 0.05;
  
  // A kayak naturally has a slight baseline pivot offset even at zero speed 
  // due to hull shape, ensuring wind always has some effect.
  const BASELINE_PIVOT = 0.05;
  let finalPivotY = BASELINE_PIVOT + gearLoad + forwardShift - skegShift;
  
  // Clamp between -1.0 and 1.0
  finalPivotY = Math.max(-1.0, Math.min(1.0, finalPivotY));

  // Wind Torque: Calculate lateral wind force based on relative wind angle.
  const relativeWindAngle = windAngle - boatHeadingRad;
  const lateralWindForce = windSpeed * Math.sin(relativeWindAngle) * hullWindConstant;
  // Negate the torque because a positive force (pushing right) with a forward pivot (positive Y)
  // causes the stern to swing right, meaning the boat turns Left (Counter-Clockwise = negative rotation).
  const torqueWind = -1 * lateralWindForce * finalPivotY;

  // Edging Torque: Asymmetrical hull carving. Torque equals -1 * edging * paddleSpeed * edgeCarveConstant.
  const torqueEdge = -1 * edging * paddleSpeed * edgeCarveConstant;

  // Paddle Torque: Find the center of the paddle stroke: (strokeMin + strokeMax) / 2. 
  // Torque equals strokeCenter * paddleSpeed * paddleSweepConstant.
  const strokeCenter = (strokeMin + strokeMax) / 2;
  const torquePaddle = strokeCenter * paddleSpeed * paddleSweepConstant;

  const netTorque = torqueWind + torqueEdge + torquePaddle;

  return {
    finalPivotY,
    torqueWind,
    torqueEdge,
    torquePaddle,
    netTorque,
  };
}

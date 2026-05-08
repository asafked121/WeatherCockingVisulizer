import { useRef, useEffect, useState, type FC } from 'react';
import { useKayakStore } from '../store/useKayakStore';
import { calculateHydrodynamics } from '../lib/physics';

export const KayakCanvas: FC = () => {
  const { state } = useKayakStore();
  const [currentAngle, setCurrentAngle] = useState(0);
  const [waterOffset, setWaterOffset] = useState(0);
  const lastTimeRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const angleRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartAngleRef = useRef<number>(0);
  const initialBoatAngleRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animationFrameId: number;
    
    const animate = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const deltaTime = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      const currentHeadingRad = angleRef.current * (Math.PI / 180);
      const dynamicForces = calculateHydrodynamics(state, currentHeadingRad);

      if (!isDraggingRef.current) {
        // Update rotation with dampening
        const angularAcceleration = dynamicForces.netTorque * 0.5; // Tuning param
        velocityRef.current += angularAcceleration * deltaTime;
        velocityRef.current *= 0.95; // Friction
        
        angleRef.current += velocityRef.current;
        setCurrentAngle(angleRef.current);
      } else {
        // Reset velocity when dragging so it doesn't build up
        velocityRef.current = 0;
      }

      // Animate water
      setWaterOffset((prev) => (prev + state.paddleSpeed * 2) % 200);

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [state]);

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    velocityRef.current = 0;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      dragStartAngleRef.current = Math.atan2(dy, dx) * (180 / Math.PI);
      initialBoatAngleRef.current = angleRef.current;
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const currentMouseAngle = Math.atan2(dy, dx) * (180 / Math.PI);
    
    const deltaAngle = currentMouseAngle - dragStartAngleRef.current;
    angleRef.current = initialBoatAngleRef.current + deltaAngle;
    setCurrentAngle(angleRef.current);
    velocityRef.current = 0;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const currentHeadingRad = currentAngle * (Math.PI / 180);
  const dynamicForces = calculateHydrodynamics(state, currentHeadingRad);

  const kayakScale = state.length / 16.0;
  const kayakWidthScale = state.width / 0.6;
  const boatLengthPx = 300 * kayakScale;
  const boatWidthPx = 50 * kayakWidthScale;

  // Map CLR to pixels. PivotY=+1 means bow (top, -Y in SVG).
  const clrPx = -(dynamicForces.finalPivotY * (boatLengthPx / 2));

  // Edging footprint
  const edgeOffset = state.edging * 15;
  const boatPath = `M 0,${-boatLengthPx/2} 
                    C ${boatWidthPx/2 + edgeOffset},${-boatLengthPx/4} 
                      ${boatWidthPx/2},${boatLengthPx/4} 
                      0,${boatLengthPx/2} 
                    C ${-boatWidthPx/2},${boatLengthPx/4} 
                      ${-boatWidthPx/2 + edgeOffset},${-boatLengthPx/4} 
                      0,${-boatLengthPx/2} Z`;

  // Stroke range visualization pixels
  const strokeMinY = -(state.strokeMin * (boatLengthPx / 2));
  const strokeMaxY = -(state.strokeMax * (boatLengthPx / 2));
  const strokeCenterY = (strokeMinY + strokeMaxY) / 2;

  return (
    <div 
      className="canvas-container"
      ref={containerRef}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      onTouchCancel={handlePointerUp}
      style={{ cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'none' }}
    >
      <div 
        className="water-background" 
        style={{ 
          backgroundPositionY: `${waterOffset}px`,
          transform: `rotate(${currentAngle}deg)`
        }} 
      />

      <div 
        className="boat-container" 
        style={{ transform: `rotate(${currentAngle}deg)` }}
      >

        <svg 
          width="600" 
          height="600" 
          viewBox="-300 -300 600 600" 
          className="boat-svg"
        >
          <defs>
            <linearGradient id="boatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff8c00" />
              <stop offset="50%" stopColor="#ffb347" />
              <stop offset="100%" stopColor="#ff8c00" />
            </linearGradient>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="5" dy="10" stdDeviation="8" floodOpacity="0.4" />
            </filter>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#00d2ff" />
            </marker>
          </defs>

          {/* Bow Wave / High Pressure */}
          <g className="bow-wave" opacity={Math.max(0.1, state.paddleSpeed / 10)}>
             {/* High Pressure Gradient */}
             <circle cx="0" cy={-boatLengthPx/2 - 20} r={50 * (1 + state.paddleSpeed / 5)} fill="url(#bowGrad)" style={{ mixBlendMode: 'overlay' }} />
             {/* Isobars / Flow Lines */}
             <path d={`M -60,${-boatLengthPx/2 + 10} Q 0,${-boatLengthPx/2 - 60} 60,${-boatLengthPx/2 + 10}`} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="3" />
             <path d={`M -80,${-boatLengthPx/2 + 30} Q 0,${-boatLengthPx/2 - 80} 80,${-boatLengthPx/2 + 30}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
             <path d={`M -100,${-boatLengthPx/2 + 50} Q 0,${-boatLengthPx/2 - 100} 100,${-boatLengthPx/2 + 50}`} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
             {state.showLabels && <text x="0" y={-boatLengthPx/2 - 70} fill="white" fontSize="12" textAnchor="middle" fontWeight="bold" letterSpacing="2">HIGH PRESSURE</text>}
          </g>

          {/* Stern Wake / Low Pressure */}
          <g className="stern-wake-lines" opacity={Math.max(0.1, state.paddleSpeed / 10)}>
             {/* Low Pressure Gradient */}
             <ellipse cx="0" cy={boatLengthPx/2 + 50} rx={40 * (1 + state.paddleSpeed / 3)} ry={80 * (1 + state.paddleSpeed / 3)} fill="url(#sternGrad)" />
             {/* Wake Lines */}
             <path d={`M -20,${boatLengthPx/2} Q -30,${boatLengthPx/2 + 100} -10,${boatLengthPx/2 + 200}`} fill="none" stroke="#00d2ff" strokeWidth="3" strokeDasharray="6 6" />
             <path d={`M 20,${boatLengthPx/2} Q 30,${boatLengthPx/2 + 100} 10,${boatLengthPx/2 + 200}`} fill="none" stroke="#00d2ff" strokeWidth="3" strokeDasharray="6 6" />
             <path d={`M -40,${boatLengthPx/2 + 20} Q -60,${boatLengthPx/2 + 120} -30,${boatLengthPx/2 + 220}`} fill="none" stroke="rgba(0, 210, 255, 0.5)" strokeWidth="2" strokeDasharray="8 8" />
             <path d={`M 40,${boatLengthPx/2 + 20} Q 60,${boatLengthPx/2 + 120} 30,${boatLengthPx/2 + 220}`} fill="none" stroke="rgba(0, 210, 255, 0.5)" strokeWidth="2" strokeDasharray="8 8" />
             {state.showLabels && <text x="0" y={boatLengthPx/2 + 80} fill="#00d2ff" fontSize="12" textAnchor="middle" fontWeight="bold" letterSpacing="2">LOW PRESSURE</text>}
          </g>

          {/* Keel shadow/wake for visual depth */}
          <ellipse cx="0" cy="0" rx={boatWidthPx*0.8} ry={boatLengthPx*0.6} fill="rgba(0,50,100,0.2)" filter="blur(10px)" />

          <path 
            d={boatPath} 
            fill="url(#boatGrad)" 
            stroke="#cc7000" 
            strokeWidth="3" 
            filter="url(#shadow)" 
          />

          {/* Cockpit */}
          <ellipse cx="0" cy={boatLengthPx * 0.1} rx={boatWidthPx * 0.35} ry={boatLengthPx * 0.15} fill="#1e293b" stroke="#334155" strokeWidth="4" />
          {/* Seat backrest */}
          <path d={`M ${-boatWidthPx * 0.2},${boatLengthPx * 0.18} Q 0,${boatLengthPx * 0.22} ${boatWidthPx * 0.2},${boatLengthPx * 0.18}`} fill="none" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />

          {/* Front Bungees (Deck rigging) */}
          <g stroke="#884400" strokeWidth="1.5" opacity="0.8">
            <line x1={-boatWidthPx*0.2} y1={-boatLengthPx*0.2} x2={boatWidthPx*0.2} y2={-boatLengthPx*0.25} />
            <line x1={boatWidthPx*0.2} y1={-boatLengthPx*0.25} x2={-boatWidthPx*0.15} y2={-boatLengthPx*0.35} />
            <line x1={-boatWidthPx*0.15} y1={-boatLengthPx*0.35} x2={boatWidthPx*0.1} y2={-boatLengthPx*0.4} />
          </g>

          {/* Boat Text Labels */}
          {state.showLabels && (
            <>
              <text x="0" y={-boatLengthPx/2 + 25} fill="rgba(255,255,255,0.8)" fontSize="10" textAnchor="middle" fontWeight="bold">BOW</text>
              <text x="0" y={boatLengthPx/2 - 10} fill="rgba(255,255,255,0.8)" fontSize="10" textAnchor="middle" fontWeight="bold">STERN</text>
            </>
          )}

          <circle cx="0" cy="0" r="5" fill="black" />
          <circle cx="0" cy="0" r="3" fill="white" />

          {/* Lever Arm */}
          <line 
            x1="0" y1="0" 
            x2="0" y2={clrPx} 
            stroke="#ff0044" 
            strokeWidth="4" 
            strokeDasharray="6 4" 
          />
          <circle cx="0" cy={clrPx} r="8" fill="#ff0044" stroke="white" strokeWidth="2" />

          {/* Wind Force Vector */}
          {state.windSpeed > 0 && (
            <g transform={`rotate(${-currentAngle}) translate(0, 0) rotate(${(state.windAngle * 180 / Math.PI) - 90})`}>
              <line x1="-200" y1="0" x2="-80" y2="0" stroke="rgba(200,230,255,0.8)" strokeWidth={2 + state.windSpeed / 3} />
              <polygon points="-80,0 -100,-15 -100,15" fill="rgba(200,230,255,0.8)" />
            </g>
          )}

          {/* Carving Force Vector */}
          {Math.abs(state.edging) > 0 && state.paddleSpeed > 0 && (
            <path 
              d={`M ${state.edging > 0 ? 50 : -50}, ${-boatLengthPx/2} Q 0,${-boatLengthPx/2 - 80} ${state.edging > 0 ? -30 : 30},${-boatLengthPx/2 - 40}`}
              fill="none"
              stroke="#00d2ff"
              strokeWidth="5"
              markerEnd="url(#arrowhead)"
            />
          )}

          {/* Stroke Range Visualization */}
          <g className="stroke-range">
            {/* Right side stroke arc */}
            <path
              d={`M ${boatWidthPx/2 + 5},${strokeMaxY} Q ${boatWidthPx/2 + 30},${strokeCenterY} ${boatWidthPx/2 + 5},${strokeMinY}`}
              stroke="rgba(56, 189, 248, 0.4)"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            {/* Right side center point (torque origin) */}
            <circle cx={boatWidthPx/2 + 18} cy={strokeCenterY} r="4" fill="#38bdf8" />

            {/* Left side stroke arc */}
            <path
              d={`M ${-boatWidthPx/2 - 5},${strokeMaxY} Q ${-boatWidthPx/2 - 30},${strokeCenterY} ${-boatWidthPx/2 - 5},${strokeMinY}`}
              stroke="rgba(56, 189, 248, 0.4)"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            {/* Left side center point (torque origin) */}
            <circle cx={-boatWidthPx/2 - 18} cy={strokeCenterY} r="4" fill="#38bdf8" />
          </g>
        </svg>
      </div>

      <div className="telemetry-overlay">
        <h3>Live Telemetry</h3>
        <p><strong>Heading:</strong> {((currentAngle % 360 + 360) % 360).toFixed(1)}°</p>
        <p><strong>Net Torque:</strong> {dynamicForces.netTorque.toFixed(3)}</p>
        <p><strong>CLR (Pivot):</strong> {dynamicForces.finalPivotY.toFixed(2)}</p>
      </div>
    </div>
  );
};

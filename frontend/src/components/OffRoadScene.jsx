import { useRef } from 'react';
import { useSceneParallax } from '../hooks/useSceneParallax';

const ROAD_PATH =
  'M 200 55 C 270 95, 290 135, 235 175 C 175 215, 155 260, 195 305 C 245 355, 275 400, 220 445 C 165 490, 175 535, 205 580';

function SuvGraphic() {
  return (
    <g className="offroad-suv" transform="translate(-44, -22)">
      <ellipse cx="44" cy="40" rx="28" ry="3" fill="rgba(0,0,0,0.3)" />
      <rect x="14" y="20" width="58" height="14" rx="3" fill="#334155" />
      <path d="M22 20 L32 9 L54 9 L66 20 Z" fill="#475569" />
      <rect x="34" y="11" width="8" height="7" rx="1" fill="rgba(147,197,253,0.4)" />
      <rect x="48" y="11" width="8" height="7" rx="1" fill="rgba(147,197,253,0.4)" />
      <circle cx="26" cy="36" r="7" fill="#0f172a" />
      <circle cx="26" cy="36" r="3.5" fill="#475569" />
      <circle cx="62" cy="36" r="7" fill="#0f172a" />
      <circle cx="62" cy="36" r="3.5" fill="#475569" />
      <rect x="68" y="24" width="5" height="4" rx="1" fill="#fef9c3" className="offroad-headlight-glow" />
      <ellipse cx="78" cy="26" rx="18" ry="6" fill="rgba(254,249,195,0.12)" className="offroad-headlight-beam-svg" />
    </g>
  );
}

function Tree({ x, y, s = 1, delay = 0 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <g className="offroad-tree" style={{ animationDelay: `${delay}s` }}>
        <rect x="-2" y="12" width="4" height="10" fill="#3d2b1f" />
        <polygon points="0,0 -10,14 10,14" fill="#1a4d2e" />
        <polygon points="0,-6 -8,8 8,8" fill="#22663a" />
      </g>
    </g>
  );
}

export default function OffRoadScene() {
  const sceneRef = useRef(null);
  useSceneParallax(sceneRef);

  return (
    <div className="offroad-scene" ref={sceneRef} aria-hidden="true">
      <div className="offroad-camera">
        <div className="offroad-sky" />
        <div className="offroad-sun" />
        <div className="offroad-sun-rays" />

        <div className="offroad-layer offroad-layer-clouds" data-depth="1">
          <div className="offroad-cloud offroad-cloud-1" />
          <div className="offroad-cloud offroad-cloud-2" />
          <div className="offroad-cloud offroad-cloud-3" />
        </div>

        <div className="offroad-layer offroad-layer-far" data-depth="2">
          <svg viewBox="0 0 400 650" preserveAspectRatio="xMidYMid slice" className="offroad-mountains-svg">
            <path
              d="M0 380 L60 280 L120 320 L180 240 L240 300 L300 220 L360 280 L400 260 L400 650 L0 650 Z"
              fill="#1e3a5f"
              opacity="0.55"
            />
          </svg>
        </div>

        <div className="offroad-layer offroad-layer-mid" data-depth="3">
          <svg viewBox="0 0 400 650" preserveAspectRatio="xMidYMid slice" className="offroad-mountains-svg">
            <path
              d="M0 420 L50 360 L100 390 L160 330 L220 370 L280 310 L340 350 L400 330 L400 650 L0 650 Z"
              fill="#1a4d3e"
              opacity="0.8"
            />
          </svg>
        </div>

        <div className="offroad-layer offroad-layer-scene" data-depth="4">
          <svg viewBox="0 0 400 650" preserveAspectRatio="xMidYMid slice" className="offroad-main-svg">
            <defs>
              <path id="offroad-motion-path" d={ROAD_PATH} />
              <linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6b5344" />
                <stop offset="100%" stopColor="#3d2e1e" />
              </linearGradient>
            </defs>

            <path d="M0 650 L0 400 Q100 380 200 350 Q300 420 400 380 L400 650 Z" fill="#2d4a28" opacity="0.55" />

            <path
              d={ROAD_PATH}
              fill="none"
              stroke="url(#roadGrad)"
              strokeWidth="26"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
            <path d={ROAD_PATH} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1.5" strokeDasharray="6 10" />

            <Tree x={45} y={480} s={1.2} delay={0} />
            <Tree x={340} y={520} s={1} delay={0.8} />
            <Tree x={80} y={560} s={0.85} delay={1.5} />
            <Tree x={310} y={420} s={0.9} delay={0.3} />
            <ellipse cx="120" cy="590" rx="14" ry="8" fill="#3d3228" opacity="0.7" />
            <ellipse cx="290" cy="570" rx="18" ry="10" fill="#3d3228" opacity="0.6" />

            <g className="offroad-vehicle-rig">
              <animateMotion
                dur="28s"
                repeatCount="indefinite"
                rotate="auto"
                calcMode="spline"
                keyTimes="0;1"
                keySplines="0.45 0 0.55 1"
              >
                <mpath href="#offroad-motion-path" />
              </animateMotion>
              <g className="offroad-vehicle-body">
                <g className="offroad-dust-group">
                  <circle className="offroad-dust-particle d1" cx="-20" cy="18" r="3" fill="rgba(180,150,100,0.5)" />
                  <circle className="offroad-dust-particle d2" cx="-28" cy="20" r="4" fill="rgba(180,150,100,0.35)" />
                  <circle className="offroad-dust-particle d3" cx="-15" cy="22" r="2.5" fill="rgba(180,150,100,0.4)" />
                </g>
                <SuvGraphic />
              </g>
            </g>
          </svg>
        </div>

        <div className="offroad-fog offroad-fog-1" />
        <div className="offroad-fog offroad-fog-2" />
        <div className="offroad-mist" />

        <div className="offroad-atmo-particles">
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}

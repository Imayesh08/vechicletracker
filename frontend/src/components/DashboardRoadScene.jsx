/**
 * Subtle daytime highway background for the dashboard.
 * Pure CSS/SVG — pointer-events none, fixed behind content.
 */
export default function DashboardRoadScene() {
  return (
    <div className="dash-scene" aria-hidden="true">
      <div className="dash-scene-camera">
        {/* Layer 1 — sky & far mountains */}
        <div className="dash-layer dash-layer-1">
          <div className="dash-sky" />
          <svg className="dash-mountains-far" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
            <path
              d="M0 320 L120 220 L240 280 L380 180 L520 260 L640 200 L780 270 L920 190 L1060 250 L1200 210 L1440 280 L1440 400 L0 400 Z"
              fill="rgba(148, 163, 184, 0.35)"
            />
          </svg>
        </div>

        {/* Layer 2 — hills & clouds */}
        <div className="dash-layer dash-layer-2">
          <svg className="dash-hills" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice">
            <path
              d="M0 260 L180 200 L360 240 L540 170 L720 230 L900 180 L1080 220 L1260 190 L1440 240 L1440 320 L0 320 Z"
              fill="rgba(100, 116, 139, 0.2)"
            />
          </svg>
          <div className="dash-cloud dash-cloud-a" />
          <div className="dash-cloud dash-cloud-b" />
          <div className="dash-cloud dash-cloud-c" />
        </div>

        {/* Layer 3 — distant trees */}
        <div className="dash-layer dash-layer-3">
          <svg className="dash-trees" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice">
            <g opacity="0.35" fill="#64748b">
              <polygon points="80,120 70,90 90,90" />
              <rect x="78" y="118" width="4" height="14" />
              <polygon points="200,130 188,98 212,98" />
              <rect x="198" y="128" width="4" height="16" />
              <polygon points="420,125 408,92 432,92" />
              <rect x="418" y="123" width="4" height="15" />
              <polygon points="680,118 668,86 692,86" />
              <rect x="678" y="116" width="4" height="14" />
              <polygon points="920,128 908,95 932,95" />
              <rect x="918" y="126" width="4" height="16" />
              <polygon points="1150,122 1138,90 1162,90" />
              <rect x="1148" y="120" width="4" height="14" />
              <polygon points="1320,130 1308,98 1332,98" />
              <rect x="1318" y="128" width="4" height="14" />
            </g>
          </svg>
        </div>

        {/* Layer 4 — perspective road */}
        <div className="dash-layer dash-layer-4">
          <div className="dash-road-wrap">
            <div className="dash-road-surface">
              <div className="dash-road-edge dash-road-edge-l" />
              <div className="dash-road-edge dash-road-edge-r" />
              <div className="dash-road-markings" />
            </div>
          </div>
        </div>

        {/* Layer 5 — moving vehicles */}
        <div className="dash-layer dash-layer-5">
          <div className="dash-car dash-car-1">
            <MiniCar color="#64748b" />
          </div>
          <div className="dash-car dash-car-2 dash-car-reverse">
            <MiniCar color="#475569" />
          </div>
          <div className="dash-car dash-car-3">
            <MiniCar color="#94a3b8" />
          </div>
        </div>

        {/* Decorative elements */}
        <div className="dash-decor">
          <div className="dash-tire-tracks" />
          <div className="dash-speed-lines">
            <span /><span /><span />
          </div>
          <div className="dash-dust">
            <span /><span /><span /><span />
          </div>
        </div>

        <div className="dash-haze" />
      </div>
    </div>
  );
}

function MiniCar({ color }) {
  return (
    <svg width="40" height="22" viewBox="0 0 40 22" className="dash-car-svg">
      <ellipse cx="20" cy="20" rx="16" ry="2" fill="rgba(0,0,0,0.08)" />
      <rect x="4" y="9" width="32" height="9" rx="2" fill={color} />
      <path d="M10 9 L14 3 L26 3 L30 9 Z" fill={color} />
      <rect x="16" y="4" width="5" height="4" rx="0.5" fill="rgba(255,255,255,0.35)" />
      <circle cx="12" cy="18" r="3.5" fill="#334155" />
      <circle cx="28" cy="18" r="3.5" fill="#334155" />
    </svg>
  );
}

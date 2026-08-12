import OffRoadScene from './OffRoadScene';

/**
 * Auth brand panel with cinematic off-road scene background.
 */
export default function AuthBrand({ title, description, features }) {
  return (
    <div className="auth-brand auth-brand--offroad">
      <OffRoadScene />
      <div className="auth-brand-content auth-brand-enter auth-brand-glass">
        <div className="auth-brand-icon auth-enter-icon auth-icon-glow">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-5.4A2 2 0 0 0 13.7 3H10.3a2 2 0 0 0-1.8 1.1L5.8 10 4.5 11.1C3.7 11.3 3 12.1 3 13v3c0 .6.4 1 1 1h2" />
            <circle cx="7" cy="17" r="2" />
            <circle cx="17" cy="17" r="2" />
          </svg>
        </div>
        <h1 className="auth-enter-heading auth-text-shadow">{title}</h1>
        <p className="auth-enter-desc auth-text-shadow">{description}</p>
        <div className="auth-features">
          {features.map((feature, i) => (
            <div className={`auth-feature auth-enter-feature auth-enter-feature-${i + 1}`} key={feature.label}>
              <div className="auth-feature-icon">{feature.icon}</div>
              {feature.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

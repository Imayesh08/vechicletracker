import { useScrollAnimation } from '../hooks/useScrollAnimation';

const VARIANTS = ['fade-up', 'fade-scale', 'slide-left', 'slide-right', 'dash-up'];

/**
 * Reusable scroll-reveal wrapper. Animates on every viewport entry (up or down).
 *
 * @param {string} variant - fade-up | fade-scale | slide-left | slide-right
 * @param {number} delay   - stagger delay in ms
 */
export default function ScrollReveal({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
  as: Tag = 'div',
  style,
  ...rest
}) {
  const safeVariant = VARIANTS.includes(variant) ? variant : 'fade-up';
  const { ref, isVisible } = useScrollAnimation();

  return (
    <Tag
      ref={ref}
      className={`scroll-reveal scroll-reveal--${safeVariant}${isVisible ? ' is-visible' : ''}${className ? ` ${className}` : ''}`}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

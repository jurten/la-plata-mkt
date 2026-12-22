import { useId, type AnchorHTMLAttributes, type ReactNode } from 'react';
import '../styles/liquid-glass-button.css';

/*
 * iOS-style liquid glass link, adapted from Ali Imam's "Liquid Glass Button"
 * on 21st.dev (MIT). An SVG turbulence map displaces the backdrop through
 * backdrop-filter, and stacked inset shadows draw the lit glass rim.
 * Chromium bends the backdrop; Safari and Firefox keep a frosted blur.
 */
interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
}

export default function LiquidGlassButton({ children, className = '', ...props }: Props) {
  const filterId = `liquid-glass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <a className={`liquid-glass-button ${className}`.trim()} {...props}>
      <span className="liquid-glass-frost" aria-hidden="true" />
      <span className="liquid-glass-lens" aria-hidden="true" style={{ backdropFilter: `url("#${filterId}")` }} />
      <span className="liquid-glass-rim" aria-hidden="true" />
      <span className="liquid-glass-label">{children}</span>
      <svg className="liquid-glass-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves={1} seed={1} result="turbulence" />
            <feGaussianBlur in="turbulence" stdDeviation={2} result="blurredNoise" />
            <feDisplacementMap in="SourceGraphic" in2="blurredNoise" scale={70} xChannelSelector="R" yChannelSelector="B" result="displaced" />
            <feGaussianBlur in="displaced" stdDeviation={4} result="finalBlur" />
            <feComposite in="finalBlur" in2="finalBlur" operator="over" />
          </filter>
        </defs>
      </svg>
    </a>
  );
}

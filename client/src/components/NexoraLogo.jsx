import React from 'react';
import logoFullLight from '../assets/logo/nexora-logo-light-bg.png';
import logoFullDark from '../assets/logo/nexora-logo-dark-bg.png';
import logoNavLight from '../assets/logo/nexora-nav-light.png';
import logoNavDark from '../assets/logo/nexora-nav-dark.png';
import logoSymbol from '../assets/logo/nexora-symbol.png';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Official NEXORA Brand Logo Component
 * Uses the exact user-uploaded logo without distortion, emojis, or substitute symbols.
 */
export default function NexoraLogo({
  variant = 'navbar', // 'full' | 'navbar' | 'symbol'
  forceDarkBg = false,
  className = 'h-9',
}) {
  const { theme } = useTheme();
  const isDarkSurface = forceDarkBg || theme === 'dark';

  if (variant === 'symbol') {
    return (
      <img
        src={logoSymbol}
        alt="NEXORA Symbol"
        className={`w-auto object-contain select-none ${className}`}
        draggable={false}
      />
    );
  }

  if (variant === 'full') {
    return (
      <img
        src={isDarkSurface ? logoFullDark : logoFullLight}
        alt="NEXORA — The All-in-One Business Operating System"
        className={`w-auto object-contain select-none ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <img
      src={isDarkSurface ? logoNavDark : logoNavLight}
      alt="NEXORA"
      className={`w-auto object-contain select-none ${className}`}
      draggable={false}
    />
  );
}

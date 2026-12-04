import React from 'react';

/**
 * Official SVG Brand Logos (Simple Icons / Vector Marks — Zero Emojis)
 */
export function BrandTechLogo({ name, className = 'w-6 h-6' }) {
  switch (name) {
    case 'MongoDB':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-emerald-500`}>
          <path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z" />
        </svg>
      );
    case 'React':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={`${className} text-[#00B8FF]`}>
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'Node.js':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-lime-500`}>
          <path d="M12 1.85c-.27 0-.55.07-.78.2l-7.44 4.3c-.48.28-.78.8-.78 1.36v8.58c0 .56.3 1.08.78 1.36l7.44 4.3c.46.26 1.04.26 1.5 0l7.44-4.3c.48-.28.78-.8.78-1.36V7.71c0-.56-.3-1.08-.78-1.36l-7.44-4.3c-.23-.13-.49-.2-.72-.2zm-.15 4.88h1.58v7.78c0 1.79-.96 2.62-2.55 2.62-.98 0-1.78-.36-2.23-1.02l1.02-.84c.28.4.65.62 1.18.62.73 0 1-.42 1-1.33V6.73zm3.67 3.06c1.58 0 2.62.79 2.74 2.18h-1.45c-.1-.6-.54-.96-1.29-.96-.72 0-1.18.31-1.18.79 0 .41.3.64 1.07.8l.95.2c1.48.32 2.14.92 2.14 2.02 0 1.36-1.14 2.23-2.88 2.23-1.72 0-2.79-.82-2.92-2.25h1.5c.13.66.62 1.03 1.44 1.03.81 0 1.32-.34 1.32-.85 0-.42-.31-.68-1.06-.84l-.97-.21c-1.38-.3-2.06-.92-2.06-1.99 0-1.29 1.08-2.15 2.65-2.15z" />
        </svg>
      );
    case 'AWS':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={`${className} text-amber-500`}>
          <path d="M4 15.5c4.5 3.2 11.5 3.2 16 0" strokeLinecap="round" />
          <path d="M18.2 14.2L20.5 15.5L19.4 18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 11.5L7.5 6.5L9.5 11.5M6.1 10.2H8.9M11.2 6.5L12.4 11.5L13.7 7.5L15 11.5L16.2 6.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Docker':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#1769FF]`}>
          <path d="M13 5h2.5v2.5H13V5zm-3 0h2.5v2.5H10V5zM7 8h2.5v2.5H7V8zm3 0h2.5v2.5H10V8zm3 0h2.5v2.5H13V8zm3 0h2.5v2.5H16V8zM4 11h2.5v2.5H4V11zm3 0h2.5v2.5H7V11zm3 0h2.5v2.5H10V11zm3 0h2.5v2.5H13V11zm8.4 1.2c-.6-.4-1.8-.5-2.6-.3-.2-1.1-.9-2-1.8-2.5l-.4-.2-.2.4c-.4.8-.5 2-.1 2.9-.5.3-1.4.4-2.1.4H2.3c-.3 1.8.2 4.1 1.6 5.6 1.4 1.5 3.6 2.2 6.4 2.2 5.4 0 9.4-2.5 11.2-7 .8.1 1.8 0 2.4-.9l.2-.3-.7-.3z" />
        </svg>
      );
    case 'OpenAI':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`${className} text-teal-500`}>
          <path d="M12 3a4.5 4.5 0 0 1 4.1 2.7A4.5 4.5 0 0 1 20.5 10a4.5 4.5 0 0 1-1.9 3.7A4.5 4.5 0 0 1 15 19.8 4.5 4.5 0 0 1 8.9 20a4.5 4.5 0 0 1-4.4-4.3A4.5 4.5 0 0 1 6.4 12 4.5 4.5 0 0 1 10 5.7 4.5 4.5 0 0 1 12 3Z" />
          <polygon points="12,8.5 15,10.2 15,13.8 12,15.5 9,13.8 9,10.2" />
        </svg>
      );
    case 'Gemini':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#762BFF]`}>
          <path d="M12 2C12.4 7.3 16.7 11.6 22 12C16.7 12.4 12.4 16.7 12 22C11.6 16.7 7.3 12.4 2 12C7.3 11.6 11.6 7.3 12 2Z" />
        </svg>
      );
    case 'GitHub':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-slate-700 dark:text-slate-200`}>
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56v-2.02c-3.2.7-3.87-1.39-3.87-1.39-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.07 11.07 0 015.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.39-5.27 5.67.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
        </svg>
      );
    case 'Stripe':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-indigo-500`}>
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
        </svg>
      );
    case 'Razorpay':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} text-[#1769FF]`}>
          <path d="M15.4 2L7.8 14.2h4.7L9.6 22l10.6-13.6h-5.1L18.4 2h-3zM5.2 10.6L2 22h5.1l3.1-11.4H5.2z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M8 12h8M12 8v8" />
        </svg>
      );
  }
}

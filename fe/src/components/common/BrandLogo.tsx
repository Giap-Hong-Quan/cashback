interface BrandLogoProps {
  size?: 'sm' | 'md';
  showText?: boolean;
}

const BrandLogo = ({ size = 'md', showText = true }: BrandLogoProps) => {
  const iconDim = size === 'sm' ? 32 : 36;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_6px_16px_rgba(79,70,229,0.34)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cb-base" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="50%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="cb-ribbon" x1="12" y1="22" x2="35" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="cb-top-glow" x1="22" y1="0" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Rounded App Squircle */}
        <rect width="44" height="44" rx="13" fill="url(#cb-base)" />
        <rect x="1" y="1" width="42" height="21" rx="12" fill="url(#cb-top-glow)" />

        {/* Upper White Arrow Ribbon (exact 180° mirror of lower ribbon) */}
        <path
          d="M33 24.5C33 30.3 28.3 35 22.5 35H15.5L18.2 37.7C19.1 38.6 18.5 40 17.2 40H15.8L9.6 33.8C8.9 33.1 8.9 31.9 9.6 31.2L15.8 25H17.2C18.5 25 19.1 26.4 18.2 27.3L15.5 30H22.2C25.4 30 28 27.4 28 24.2V22.5H33V24.5Z"
          fill="#FFFFFF"
          transform="rotate(180 22 22)"
        />

        {/* Lower Mint-Sky Arrow Ribbon (Cash Returning Back) */}
        <path
          d="M33 24.5C33 30.3 28.3 35 22.5 35H15.5L18.2 37.7C19.1 38.6 18.5 40 17.2 40H15.8L9.6 33.8C8.9 33.1 8.9 31.9 9.6 31.2L15.8 25H17.2C18.5 25 19.1 26.4 18.2 27.3L15.5 30H22.2C25.4 30 28 27.4 28 24.2V22.5H33V24.5Z"
          fill="url(#cb-ribbon)"
        />

        {/* Center Coin */}
        <circle cx="22" cy="22" r="3.4" fill="#FFFFFF" />
      </svg>

      {showText && (
        <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
          Cash<span className="text-indigo-600">Back</span>
        </span>
      )}
    </span>
  );
};

export default BrandLogo;

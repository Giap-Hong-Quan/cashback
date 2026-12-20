export type PlatformType = 'shopee' | 'tiktok' | 'lazada';

interface PlatformIconProps {
  platform: PlatformType;
  size?: 'sm' | 'md';
}

const PlatformIcon = ({ platform, size = 'md' }: PlatformIconProps) => {
  const boxClass = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-10 h-10 rounded-xl';
  const svgSize = size === 'sm' ? 16 : 22;

  if (platform === 'shopee') {
    return (
      <span
        className={`${boxClass} bg-gradient-to-br from-[#FF5722] to-[#EE4D2D] grid place-items-center shrink-0 shadow-sm shadow-orange-500/25`}
        aria-label="Shopee"
      >
        <svg width={svgSize} height={svgSize} viewBox="0 0 24 24" fill="none">
          <path
            d="M8.5 8V6.8C8.5 4.9 10.1 3.5 12 3.5C13.9 3.5 15.5 4.9 15.5 6.8V8"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <rect
            x="4.5"
            y="8"
            width="15"
            height="12.5"
            rx="2.6"
            stroke="#FFFFFF"
            strokeWidth="1.9"
          />
          <path
            d="M14.3 12.1C13.9 11.4 13 11 12 11C10.7 11 9.8 11.6 9.8 12.6C9.8 13.6 10.7 14 12.1 14.3C13.5 14.6 14.4 15.1 14.4 16.2C14.4 17.3 13.4 18 11.9 18C10.7 18 9.8 17.5 9.3 16.7"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }

  if (platform === 'tiktok') {
    return (
      <span
        className={`${boxClass} bg-gradient-to-br from-slate-800 to-slate-950 grid place-items-center shrink-0 shadow-sm shadow-slate-900/25`}
        aria-label="TikTok Shop"
      >
        <svg width={svgSize} height={svgSize} viewBox="0 0 24 24" fill="none">
          {/* Cyan offset shadow */}
          <path
            d="M14.8 4.5V14.4C14.8 16.5 13.1 18.2 11 18.2C9.5 18.2 8.2 17.3 7.6 16C7.4 15.5 7.2 15 7.2 14.4C7.2 12.3 8.9 10.6 11 10.6C11.3 10.6 11.6 10.6 11.9 10.7V13.1C11.6 13 11.3 12.9 11 12.9C10.2 12.9 9.5 13.6 9.5 14.4C9.5 15.2 10.2 15.9 11 15.9C11.8 15.9 12.5 15.2 12.5 14.4V4.5H14.8Z"
            fill="#25F4EE"
            transform="translate(-0.8 -0.6)"
          />
          {/* Rose offset shadow */}
          <path
            d="M14.8 4.5C15.3 6.3 16.8 7.7 18.6 8V10.3C17.2 10.2 15.9 9.7 14.8 8.9V14.4C14.8 16.5 13.1 18.2 11 18.2C9.5 18.2 8.2 17.3 7.6 16"
            fill="#FE2C55"
            transform="translate(0.8 0.6)"
          />
          {/* Main white TikTok note */}
          <path
            d="M14.8 4.5C15.2 6.4 16.7 7.8 18.6 8.1V10.4C17.2 10.3 15.9 9.8 14.8 9V14.4C14.8 16.5 13.1 18.2 11 18.2C8.9 18.2 7.2 16.5 7.2 14.4C7.2 12.3 8.9 10.6 11 10.6C11.3 10.6 11.6 10.6 11.9 10.7V13.1C11.6 13 11.3 12.9 11 12.9C10.2 12.9 9.5 13.6 9.5 14.4C9.5 15.2 10.2 15.9 11 15.9C11.8 15.9 12.5 15.2 12.5 14.4V4.5H14.8Z"
            fill="#FFFFFF"
          />
        </svg>
      </span>
    );
  }

  // Lazada
  return (
    <span
      className={`${boxClass} bg-gradient-to-br from-[#0F146D] via-[#3B1D8F] to-[#F31260] grid place-items-center shrink-0 shadow-sm shadow-indigo-900/25`}
      aria-label="Lazada"
    >
      <svg width={svgSize} height={svgSize} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 20.2L4.8 13.4C3.3 11.9 3.3 9.4 4.8 7.9C6.2 6.5 8.5 6.5 10 7.9L12 9.8L14 7.9C15.5 6.5 17.8 6.5 19.2 7.9C20.7 9.4 20.7 11.9 19.2 13.4L12 20.2Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
        <path
          d="M12 9.8L14 7.9C15.5 6.5 17.8 6.5 19.2 7.9C20.7 9.4 20.7 11.9 19.2 13.4L12 20.2V9.8Z"
          fill="#FF80B5"
          fillOpacity="0.65"
        />
      </svg>
    </span>
  );
};

export default PlatformIcon;

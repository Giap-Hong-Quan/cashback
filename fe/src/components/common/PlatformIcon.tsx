export type PlatformType = 'shopee';

interface PlatformIconProps {
  platform?: PlatformType;
  size?: 'sm' | 'md';
}

const PlatformIcon = ({ size = 'md' }: PlatformIconProps) => {
  const boxClass = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-10 h-10 rounded-xl';
  const svgSize = size === 'sm' ? 16 : 22;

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
};

export default PlatformIcon;

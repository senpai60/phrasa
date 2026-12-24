import React from 'react';

interface IconProps {
  size?: number;
}

const svgProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const PlusIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 12 }) => (
  <svg {...svgProps(size)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const ShuffleIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </svg>
);

export const VolumeIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M11 5 6 9H2v6h4l5 4V5Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);

export const ExpandIcon: React.FC<IconProps> = ({ size = 12 }) => (
  <svg {...svgProps(size)}>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

export const ArrowRightIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
);

export const SendIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)}>
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

export const MoonIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg {...svgProps(size)}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </svg>
);

export const SunIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg {...svgProps(size)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg {...svgProps(size)}>
    <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
  </svg>
);

export const FlameIcon: React.FC<IconProps> = ({ size = 12 }) => (
  <svg {...svgProps(size)}>
    <path d="M12 2c1 4 5 5.5 5 10a5 5 0 1 1-10 0c0-2 1-3.5 2-4.5-.2 2 .8 3 1.5 3 .5-2.5-.5-5 1.5-8.5Z" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const WinMinimizeIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M5 12h14" />
  </svg>
);

export const WinMaximizeIcon: React.FC<IconProps> = ({ size = 11 }) => (
  <svg {...svgProps(size)}>
    <rect x="4" y="4" width="16" height="16" rx="2.5" />
  </svg>
);

export const WinRestoreIcon: React.FC<IconProps> = ({ size = 12 }) => (
  <svg {...svgProps(size)}>
    <rect x="4" y="8" width="12" height="12" rx="2" />
    <path d="M8 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2" />
  </svg>
);

export const WinCloseIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)} fill="currentColor" stroke="none">
    <path d="M6.5 4.5v15l12-7.5-12-7.5Z" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg {...svgProps(size)} fill="currentColor" stroke="none">
    <rect x="6" y="4.5" width="4" height="15" rx="1" />
    <rect x="14" y="4.5" width="4" height="15" rx="1" />
  </svg>
);

export const RotateCcwIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const VolumeOffIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M11 5 6 9H2v6h4l5 4V5Z" />
    <path d="m22 9-6 6M16 9l6 6" />
  </svg>
);

export const FileTextIcon: React.FC<IconProps> = ({ size = 15 }) => (
  <svg {...svgProps(size)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
  </svg>
);

export const UploadIcon: React.FC<IconProps> = ({ size = 13 }) => (
  <svg {...svgProps(size)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </svg>
);

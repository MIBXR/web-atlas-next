import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 18): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const CopyIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5" />
  </svg>
);

export const CheckIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M5 13l4 4L19 7" />
  </svg>
);

export const MoreIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none" {...p}>
    <circle cx="6" cy="12" r="1.6" />
    <circle cx="12" cy="12" r="1.6" />
    <circle cx="18" cy="12" r="1.6" />
  </svg>
);

export const HeartIcon = ({ size = 18, filled = false, ...p }: IconProps & { filled?: boolean }) => (
  <svg {...base(size)} fill={filled ? 'currentColor' : 'none'} {...p}>
    <path d="M12 20.5s-7.5-4.7-9.2-9C1.6 8.3 3.7 5 7 5c2 0 3.5 1.1 5 2.7C13.5 6.1 15 5 17 5c3.3 0 5.4 3.3 4.2 6.5-1.7 4.3-9.2 9-9.2 9Z" />
  </svg>
);

export const PlayIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none" {...p}>
    <path d="M7.5 5.4c0-1.1 1.2-1.8 2.2-1.2l9.8 6.1c.9.6.9 1.9 0 2.4l-9.8 6.1c-1 .6-2.2-.1-2.2-1.2V5.4Z" />
  </svg>
);

export const PauseIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none" {...p}>
    <rect x="6.5" y="5" width="3.8" height="14" rx="1.4" />
    <rect x="13.7" y="5" width="3.8" height="14" rx="1.4" />
  </svg>
);

export const VolumeIcon = ({ size = 18, muted = false, ...p }: IconProps & { muted?: boolean }) => (
  <svg {...base(size)} {...p}>
    <path d="M11 5.5 6.5 9H3.5a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3L11 18.5V5.5Z" />
    {muted ? (
      <path d="m16 9.5 5 5m0-5-5 5" />
    ) : (
      <>
        <path d="M15.5 8.8a4.8 4.8 0 0 1 0 6.4" />
        <path d="M18.6 6.2a8.2 8.2 0 0 1 0 11.6" />
      </>
    )}
  </svg>
);

export const ArrowUpRightIcon = ({ size = 15, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
);

export const HomeIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M3.5 10.5 12 3.5l8.5 7" />
    <path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5" />
  </svg>
);

export const ChatIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.4-4.2A7.5 7.5 0 1 1 20 11.5Z" />
    <circle cx="9" cy="11.5" r=".7" fill="currentColor" />
    <circle cx="12" cy="11.5" r=".7" fill="currentColor" />
    <circle cx="15" cy="11.5" r=".7" fill="currentColor" />
  </svg>
);

export const InboxIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 13V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5V13" />
    <path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20v4.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V13Z" />
  </svg>
);

export const UserIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M5 19.5c1.2-3.4 4-5 7-5s5.8 1.6 7 5" />
  </svg>
);

export const SearchIcon = ({ size = 19, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);

export const ListIcon = ({ size = 17, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 7h16M4 12h16M4 17h11" />
  </svg>
);

export const ShareIcon = ({ size = 17, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M12 3v12m0-12 4 4m-4-4-4 4" />
    <path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13" />
  </svg>
);

export const DownloadIcon = ({ size = 17, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
    <path d="M4.5 18.5h15" />
  </svg>
);

export const TrashIcon = ({ size = 17, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 7h16M9.5 7V4.8c0-.4.4-.8.8-.8h3.4c.4 0 .8.4.8.8V7" />
    <path d="M6.5 7 7.4 19a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4L17.5 7" />
  </svg>
);

export const GridIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
  </svg>
);

export const RowsIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M5 7h14M5 12h14M5 17h14" />
  </svg>
);

export const ShuffleIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M3 17h3.2c1.2 0 2.3-.6 3-1.6l5.6-6.8c.7-1 1.8-1.6 3-1.6H21m0 0-2.5-2.5M21 7l-2.5 2.5" />
    <path d="M3 7h3.2c1.2 0 2.3.6 3 1.6l5.6 6.8c.7 1 1.8 1.6 3 1.6H21m0 0-2.5-2.5M21 17l-2.5 2.5" />
  </svg>
);

export const PrevIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none" {...p}>
    <path d="M12.5 7.2c0-.9-1-1.4-1.8-.9l-6.4 4.8c-.6.4-.6 1.4 0 1.8l6.4 4.8c.8.5 1.8 0 1.8-.9V7.2Zm8 0c0-.9-1-1.4-1.8-.9l-6.4 4.8c-.6.4-.6 1.4 0 1.8l6.4 4.8c.8.5 1.8 0 1.8-.9V7.2Z" />
  </svg>
);

export const NextIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none" {...p}>
    <path d="M3.5 7.2c0-.9 1-1.4 1.8-.9l6.4 4.8c.6.4.6 1.4 0 1.8l-6.4 4.8c-.8.5-1.8 0-1.8-.9V7.2Zm8 0c0-.9 1-1.4 1.8-.9l6.4 4.8c.6.4.6 1.4 0 1.8l-6.4 4.8c-.8.5-1.8 0-1.8-.9V7.2Z" />
  </svg>
);

export const AlignStartIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 5v14" />
    <rect x="8" y="7.5" width="11" height="3.5" rx="1.2" />
    <rect x="8" y="13" width="7" height="3.5" rx="1.2" />
  </svg>
);

export const AlignCenterIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M12 4v16" />
    <rect x="5" y="7.5" width="14" height="3.5" rx="1.2" />
    <rect x="7.5" y="13" width="9" height="3.5" rx="1.2" />
  </svg>
);

export const AlignEndIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M20 5v14" />
    <rect x="5" y="7.5" width="11" height="3.5" rx="1.2" />
    <rect x="9" y="13" width="7" height="3.5" rx="1.2" />
  </svg>
);

export const LayoutNormalIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <rect x="4" y="9" width="16" height="6" rx="3" />
  </svg>
);

export const LayoutSeparatorIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <rect x="4" y="8" width="16" height="8" rx="3.5" />
    <path d="M12 10v4" />
  </svg>
);

export const LayoutSpacerIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <rect x="3.5" y="8.5" width="7" height="7" rx="3" />
    <rect x="13.5" y="8.5" width="7" height="7" rx="3" />
  </svg>
);

export const ContinuousIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 12h16" />
  </svg>
);

export const SteppedIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 12h16" />
    <path d="M6 9.5v5M10 9.5v5M14 9.5v5M18 9.5v5" />
  </svg>
);

export const LayersIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="m12 4 8 4.5-8 4.5-8-4.5L12 4Z" />
    <path d="m4 12.5 8 4.5 8-4.5" />
    <path d="m4 16.5 8 4.5 8-4.5" />
  </svg>
);

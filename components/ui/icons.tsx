import type { ReactNode } from "react";

type IconProps = {
  size?: number;
  className?: string;
};

// Shared frame for the thin line icons: decorative only, coloured by the text colour.
function Icon({ size = 22, className = "", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function Moon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z" />
    </Icon>
  );
}

export function Sun(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </Icon>
  );
}

export function Snowflake(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
      <path d="M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2" />
      <path d="M17.25 6.1l-.5 3.15 3 1.15M4.25 10.4l3-1.15-.5-3.15" />
      <path d="M19.75 13.6l-3 1.15.5 3.15M6.75 17.9l.5-3.15-3-1.15" />
    </Icon>
  );
}

export function Flame(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21c-3.6 0-6.5-2.7-6.5-6.3 0-2.6 1.4-4.6 3-6.2.3 1.6 1.1 2.7 2.2 3.2-.3-3.1.8-6.2 3.1-8.7.6 3 2.2 4.7 3.4 6.3 1.1 1.4 1.8 3 1.8 5.1 0 3.8-3.1 6.6-7 6.6z" />
    </Icon>
  );
}

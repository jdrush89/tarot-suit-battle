import { cn } from '@/lib/utils';

interface IconProps {
  className?: string;
  size?: number;
}

const iconBaseClass = 'text-accent';

export function FoolIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="12" r="6" fill="currentColor" opacity="0.3" />
      <path d="M20 18 L20 28 M15 22 L25 22 M15 35 L20 28 L25 35" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="28" cy="32" r="4" fill="currentColor" opacity="0.5" />
      <path d="M10 8 Q20 4 30 8" stroke="currentColor" strokeWidth="1.5" fill="none" strokeDasharray="2,2" />
    </svg>
  );
}

export function MagicianIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M20 5 L22 15 L32 15 L24 21 L27 32 L20 25 L13 32 L16 21 L8 15 L18 15 Z" fill="currentColor" opacity="0.4" />
      <ellipse cx="20" cy="35" rx="10" ry="3" fill="currentColor" opacity="0.2" />
      <path d="M12 35 L12 20 M28 35 L28 20" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="20" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}

export function HighPriestessIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M20 5 L20 35" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="10" r="5" fill="currentColor" opacity="0.3" />
      <path d="M10 18 L30 18" stroke="currentColor" strokeWidth="1.5" />
      <rect x="12" y="22" width="6" height="10" fill="currentColor" opacity="0.5" rx="1" />
      <rect x="22" y="22" width="6" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" rx="1" />
      <circle cx="15" cy="27" r="2" fill="currentColor" />
      <circle cx="25" cy="27" r="2" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

export function EmpressIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M20 8 L15 5 L20 2 L25 5 Z" fill="currentColor" />
      <circle cx="20" cy="13" r="5" fill="currentColor" opacity="0.4" />
      <path d="M12 18 Q20 22 28 18 L30 35 L10 35 Z" fill="currentColor" opacity="0.3" />
      <path d="M8 28 Q14 26 20 28 Q26 30 32 28" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <circle cx="15" cy="32" r="2" fill="currentColor" opacity="0.5" />
      <circle cx="20" cy="34" r="2" fill="currentColor" opacity="0.5" />
      <circle cx="25" cy="32" r="2" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function EmperorIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <rect x="14" y="6" width="12" height="8" fill="currentColor" opacity="0.4" />
      <path d="M14 6 L20 2 L26 6" stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="12" y="14" width="16" height="22" fill="currentColor" opacity="0.2" rx="2" />
      <path d="M8 20 L12 20 M28 20 L32 20" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="22" r="4" fill="currentColor" opacity="0.5" />
      <path d="M16 30 L24 30" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function HierophantIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M20 5 L20 35" stroke="currentColor" strokeWidth="2" />
      <path d="M15 10 L25 10" stroke="currentColor" strokeWidth="2" />
      <path d="M12 18 L28 18" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="24" r="6" fill="currentColor" opacity="0.3" />
      <path d="M17 22 L20 28 L23 22" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <circle cx="12" cy="32" r="3" fill="currentColor" opacity="0.4" />
      <circle cx="28" cy="32" r="3" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

export function LoversIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="14" cy="14" r="5" fill="currentColor" opacity="0.4" />
      <circle cx="26" cy="14" r="5" fill="currentColor" opacity="0.4" />
      <path d="M14 19 L14 30 M10 23 L18 23" stroke="currentColor" strokeWidth="1.5" />
      <path d="M26 19 L26 30 M22 23 L30 23" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 8 L18 3 L20 5 L22 3 Z" fill="currentColor" />
      <path d="M14 35 Q20 28 26 35" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function ChariotIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <rect x="12" y="10" width="16" height="16" fill="currentColor" opacity="0.3" rx="2" />
      <circle cx="20" cy="16" r="4" fill="currentColor" opacity="0.5" />
      <path d="M16 8 L20 4 L24 8" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="10" cy="32" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="30" cy="32" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 26 L10 27 M28 26 L30 27" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function StrengthIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <ellipse cx="20" cy="28" rx="12" ry="8" fill="currentColor" opacity="0.2" />
      <path d="M12 22 Q16 18 20 22 Q24 26 28 22" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="20" cy="12" r="6" fill="currentColor" opacity="0.4" />
      <path d="M16 10 Q20 14 24 10" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <circle cx="17" cy="9" r="1.5" fill="currentColor" />
      <circle cx="23" cy="9" r="1.5" fill="currentColor" />
      <path d="M8 26 Q10 20 14 24 M32 26 Q30 20 26 24" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function HermitIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="10" r="5" fill="currentColor" opacity="0.4" />
      <path d="M15 15 L14 35 L18 35 L20 20 L22 35 L26 35 L25 15" fill="currentColor" opacity="0.3" />
      <path d="M8 12 L8 35" stroke="currentColor" strokeWidth="2" />
      <circle cx="8" cy="8" r="4" fill="currentColor" opacity="0.6" />
      <path d="M6 6 L10 10 M10 6 L6 10" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function WheelIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="20" r="8" fill="currentColor" opacity="0.3" />
      <circle cx="20" cy="20" r="3" fill="currentColor" />
      <path d="M20 6 L20 14 M20 26 L20 34 M6 20 L14 20 M26 20 L34 20" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 10 L16 16 M24 24 L30 30 M30 10 L24 16 M16 24 L10 30" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}

export function JusticeIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M20 5 L20 35" stroke="currentColor" strokeWidth="2" />
      <path d="M8 14 L32 14" stroke="currentColor" strokeWidth="2" />
      <path d="M8 14 L6 20 L10 20 Z" fill="currentColor" opacity="0.4" />
      <path d="M32 14 L34 20 L30 20 Z" fill="currentColor" opacity="0.4" />
      <path d="M6 20 Q8 24 10 20" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M30 20 Q32 24 34 20" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M16 35 L24 35" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export function HangedManIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M10 5 L30 5" stroke="currentColor" strokeWidth="2" />
      <path d="M20 5 L20 12" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="17" r="5" fill="currentColor" opacity="0.4" />
      <path d="M20 22 L20 30" stroke="currentColor" strokeWidth="2" />
      <path d="M15 26 L25 26" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 30 L12 38 M24 30 L28 38" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="20" cy="17" r="2" fill="currentColor" />
    </svg>
  );
}

export function DeathIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="12" r="8" fill="currentColor" opacity="0.3" />
      <circle cx="16" cy="10" r="2" fill="currentColor" />
      <circle cx="24" cy="10" r="2" fill="currentColor" />
      <path d="M16 16 L20 14 L24 16" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M14 20 L14 35 L18 32 L20 35 L22 32 L26 35 L26 20" fill="currentColor" opacity="0.2" />
      <path d="M12 24 L8 28 L14 28 M28 24 L32 28 L26 28" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function TemperanceIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M10 8 L10 18 Q10 22 14 22 L26 22 Q30 22 30 18 L30 8" fill="currentColor" opacity="0.3" />
      <path d="M10 32 L10 22 Q10 18 14 18 L26 18 Q30 18 30 22 L30 32" fill="currentColor" opacity="0.2" />
      <path d="M20 12 L20 28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,2" />
      <circle cx="15" cy="12" r="2" fill="currentColor" />
      <circle cx="25" cy="28" r="2" fill="currentColor" />
      <path d="M8 5 L12 5 M28 5 L32 5 M8 35 L12 35 M28 35 L32 35" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function DevilIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="18" r="10" fill="currentColor" opacity="0.3" />
      <path d="M12 12 L8 4 M28 12 L32 4" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
      <circle cx="24" cy="16" r="2" fill="currentColor" />
      <path d="M15 22 Q20 26 25 22" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M12 28 L8 35 M28 28 L32 35" stroke="currentColor" strokeWidth="1.5" />
      <path d="M18 28 L20 35 L22 28" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function TowerIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M14 38 L14 12 L20 6 L26 12 L26 38" fill="currentColor" opacity="0.3" />
      <rect x="16" y="16" width="8" height="6" fill="currentColor" opacity="0.5" />
      <rect x="16" y="26" width="8" height="6" fill="currentColor" opacity="0.5" />
      <path d="M8 8 L12 14 M32 8 L28 14 M6 18 L10 16 M34 18 L30 16" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="6" r="2" fill="currentColor" />
      <circle cx="32" cy="6" r="2" fill="currentColor" />
    </svg>
  );
}

export function StarIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M20 4 L22 14 L32 14 L24 20 L27 30 L20 24 L13 30 L16 20 L8 14 L18 14 Z" fill="currentColor" opacity="0.4" />
      <circle cx="20" cy="18" r="4" fill="currentColor" />
      <circle cx="10" cy="32" r="2" fill="currentColor" opacity="0.5" />
      <circle cx="16" cy="36" r="1.5" fill="currentColor" opacity="0.4" />
      <circle cx="24" cy="36" r="1.5" fill="currentColor" opacity="0.4" />
      <circle cx="30" cy="32" r="2" fill="currentColor" opacity="0.5" />
      <path d="M8 34 Q12 32 16 34 Q20 36 24 34 Q28 32 32 34" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}

export function MoonIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="12" r="8" fill="currentColor" opacity="0.4" />
      <circle cx="24" cy="10" r="6" fill="var(--card)" />
      <path d="M8 26 Q14 20 20 26 Q26 32 32 26" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M6 32 Q13 26 20 32 Q27 38 34 32" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.5" />
      <circle cx="12" cy="28" r="3" fill="currentColor" opacity="0.3" />
      <circle cx="28" cy="28" r="3" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

export function SunIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="20" r="8" fill="currentColor" opacity="0.5" />
      <circle cx="20" cy="20" r="5" fill="currentColor" />
      <path d="M20 6 L20 10 M20 30 L20 34 M6 20 L10 20 M30 20 L34 20" stroke="currentColor" strokeWidth="2" />
      <path d="M10 10 L13 13 M27 27 L30 30 M30 10 L27 13 M13 27 L10 30" stroke="currentColor" strokeWidth="2" />
      <path d="M17 17 Q20 14 23 17" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M17 22 Q20 25 23 22" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  );
}

export function JudgementIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <path d="M18 4 L18 16 L10 16 L20 2 L30 16 L22 16 L22 4" fill="currentColor" opacity="0.4" />
      <circle cx="20" cy="8" r="3" fill="currentColor" />
      <path d="M10 24 L10 36 M20 22 L20 36 M30 24 L30 36" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="22" r="3" fill="currentColor" opacity="0.5" />
      <circle cx="20" cy="20" r="3" fill="currentColor" opacity="0.5" />
      <circle cx="30" cy="22" r="3" fill="currentColor" opacity="0.5" />
      <path d="M6 38 L34 38" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function WorldIcon({ className, size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <ellipse cx="20" cy="20" rx="14" ry="16" fill="none" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="20" cy="20" rx="6" ry="16" fill="currentColor" opacity="0.2" />
      <path d="M6 20 L34 20" stroke="currentColor" strokeWidth="1" />
      <path d="M8 12 L32 12 M8 28 L32 28" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <circle cx="20" cy="20" r="4" fill="currentColor" opacity="0.4" />
      <path d="M4 6 L8 10 M36 6 L32 10 M4 34 L8 30 M36 34 L32 30" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export const MAJOR_ARCANA_ICONS: Record<number, React.ComponentType<IconProps>> = {
  0: FoolIcon,
  1: MagicianIcon,
  2: HighPriestessIcon,
  3: EmpressIcon,
  4: EmperorIcon,
  5: HierophantIcon,
  6: LoversIcon,
  7: ChariotIcon,
  8: StrengthIcon,
  9: HermitIcon,
  10: WheelIcon,
  11: JusticeIcon,
  12: HangedManIcon,
  13: DeathIcon,
  14: TemperanceIcon,
  15: DevilIcon,
  16: TowerIcon,
  17: StarIcon,
  18: MoonIcon,
  19: SunIcon,
  20: JudgementIcon,
  21: WorldIcon,
};

import { cn } from '@/lib/utils';

interface IconProps {
  className?: string;
  size?: number;
  suitColor?: string;
}

const iconBaseClass = 'text-card-foreground';

export function DaughterIcon({ className, size = 40, suitColor }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="10" r="6" fill="currentColor" opacity="0.4" />
      <path d="M16 8 Q20 6 24 8" stroke="currentColor" strokeWidth="1" fill="none" />
      <circle cx="17" cy="9" r="1" fill="currentColor" />
      <circle cx="23" cy="9" r="1" fill="currentColor" />
      <path d="M18 12 Q20 14 22 12" stroke="currentColor" strokeWidth="0.8" fill="none" />
      
      <path d="M14 16 Q12 10 16 6 M26 16 Q28 10 24 6" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.6" />
      
      <path d="M14 16 L12 34 L20 32 L28 34 L26 16" fill="currentColor" opacity="0.25" />
      <path d="M14 16 Q20 20 26 16" stroke="currentColor" strokeWidth="1" fill="none" />
      
      <ellipse cx="20" cy="24" rx="4" ry="3" fill={suitColor || 'currentColor'} opacity="0.6" />
      
      <path d="M15 28 L13 36 M25 28 L27 36" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      
      <circle cx="20" cy="5" r="2" fill={suitColor || 'currentColor'} opacity="0.8" />
      <path d="M18 4 L20 2 L22 4" stroke={suitColor || 'currentColor'} strokeWidth="1" fill="none" />
    </svg>
  );
}

export function SonIcon({ className, size = 40, suitColor }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="10" r="5" fill="currentColor" opacity="0.4" />
      <circle cx="18" cy="9" r="1" fill="currentColor" />
      <circle cx="22" cy="9" r="1" fill="currentColor" />
      <path d="M18 12 L22 12" stroke="currentColor" strokeWidth="0.8" />
      
      <path d="M16 6 L14 4 L18 5 M24 6 L26 4 L22 5" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.7" />
      
      <path d="M16 15 L14 32 L20 30 L26 32 L24 15" fill="currentColor" opacity="0.25" />
      <path d="M16 15 L24 15" stroke="currentColor" strokeWidth="1.5" />
      
      <path d="M8 18 L16 20 L16 28 L8 26 Z" fill={suitColor || 'currentColor'} opacity="0.4" />
      <path d="M10 20 L14 21" stroke="currentColor" strokeWidth="1" />
      <path d="M10 24 L14 25" stroke="currentColor" strokeWidth="1" />
      
      <path d="M24 22 L32 18" stroke="currentColor" strokeWidth="2" />
      <circle cx="33" cy="17" r="3" fill={suitColor || 'currentColor'} opacity="0.6" />
      
      <path d="M17 32 L16 38 M23 32 L24 38" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <path d="M14 38 L26 38" stroke="currentColor" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

export function MotherIcon({ className, size = 40, suitColor }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="10" r="6" fill="currentColor" opacity="0.4" />
      <circle cx="17" cy="9" r="1" fill="currentColor" />
      <circle cx="23" cy="9" r="1" fill="currentColor" />
      <path d="M17 13 Q20 15 23 13" stroke="currentColor" strokeWidth="0.8" fill="none" />
      
      <path d="M14 5 L16 2 L20 4 L24 2 L26 5" stroke={suitColor || 'currentColor'} strokeWidth="1.5" fill="none" />
      <circle cx="20" cy="3" r="1.5" fill={suitColor || 'currentColor'} />
      <circle cx="16" cy="3" r="1" fill={suitColor || 'currentColor'} opacity="0.7" />
      <circle cx="24" cy="3" r="1" fill={suitColor || 'currentColor'} opacity="0.7" />
      
      <path d="M12 16 L10 36 L20 34 L30 36 L28 16" fill="currentColor" opacity="0.25" />
      <path d="M12 16 Q20 20 28 16" stroke="currentColor" strokeWidth="1" fill="none" />
      
      <ellipse cx="20" cy="22" rx="5" ry="4" fill={suitColor || 'currentColor'} opacity="0.5" />
      <path d="M16 22 L24 22 M20 19 L20 25" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      
      <circle cx="10" cy="26" r="4" fill="none" stroke={suitColor || 'currentColor'} strokeWidth="1.5" opacity="0.6" />
      <circle cx="30" cy="26" r="4" fill="none" stroke={suitColor || 'currentColor'} strokeWidth="1.5" opacity="0.6" />
      <path d="M10 24 L10 28 M8 26 L12 26" stroke={suitColor || 'currentColor'} strokeWidth="1" opacity="0.4" />
      <path d="M30 24 L30 28 M28 26 L32 26" stroke={suitColor || 'currentColor'} strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

export function FatherIcon({ className, size = 40, suitColor }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn(iconBaseClass, className)}>
      <circle cx="20" cy="10" r="6" fill="currentColor" opacity="0.4" />
      <circle cx="17" cy="9" r="1" fill="currentColor" />
      <circle cx="23" cy="9" r="1" fill="currentColor" />
      <path d="M16 12 L24 12" stroke="currentColor" strokeWidth="1" />
      <path d="M15 13 Q20 15 25 13" stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.6" />
      
      <path d="M12 4 L14 8 L18 6 L20 2 L22 6 L26 8 L28 4" stroke={suitColor || 'currentColor'} strokeWidth="1.5" fill="none" />
      <path d="M16 4 L20 0 L24 4" stroke={suitColor || 'currentColor'} strokeWidth="2" fill="none" />
      <circle cx="20" cy="4" r="2" fill={suitColor || 'currentColor'} />
      
      <path d="M14 16 L12 36 L20 34 L28 36 L26 16" fill="currentColor" opacity="0.3" />
      <path d="M14 16 L26 16" stroke="currentColor" strokeWidth="2" />
      
      <rect x="16" y="20" width="8" height="10" fill={suitColor || 'currentColor'} opacity="0.4" rx="1" />
      <circle cx="20" cy="25" r="2" fill="currentColor" opacity="0.6" />
      
      <path d="M6 20 L14 22" stroke="currentColor" strokeWidth="2.5" />
      <path d="M4 16 L6 20 L4 24" stroke={suitColor || 'currentColor'} strokeWidth="2" fill="none" />
      <path d="M4 14 L4 26" stroke={suitColor || 'currentColor'} strokeWidth="1.5" />
      
      <path d="M15 34 L14 38 M25 34 L26 38" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
    </svg>
  );
}

export const COURT_CARD_ICONS: Record<string, React.ComponentType<IconProps>> = {
  Daughter: DaughterIcon,
  Son: SonIcon,
  Mother: MotherIcon,
  Father: FatherIcon,
};

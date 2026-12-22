import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function TruckIcon({ size = 18, color = '#F2C97D' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 7.5A1.5 1.5 0 0 1 4 6h9.5a1 1 0 0 1 1 1v8.5H4a1.5 1.5 0 0 1-1.5-1.5V7.5Z"
        fill={color}
      />
      <Path
        d="M14.5 9h3.4a1.5 1.5 0 0 1 1.26.69l2.06 3.21a1.5 1.5 0 0 1 .24.81V14.5a1 1 0 0 1-1 1h-6V9Z"
        fill={color}
      />
      <Path d="M16 10.6h1.85L19.4 13H16v-2.4Z" fill="#61071A" />
      <Circle cx="7" cy="16.5" r="2.2" fill={color} stroke="#61071A" strokeWidth={1.2} />
      <Circle cx="17.5" cy="16.5" r="2.2" fill={color} stroke="#61071A" strokeWidth={1.2} />
    </Svg>
  );
}

export function SparkleIcon({ size = 16, color = '#F2C97D' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2.5C12.5 8.1 15.9 11.5 21.5 12C15.9 12.5 12.5 15.9 12 21.5C11.5 15.9 8.1 12.5 2.5 12C8.1 11.5 11.5 8.1 12 2.5Z"
        fill={color}
      />
    </Svg>
  );
}

export function ChevronDownIcon({ size = 14, color = '#2A2320', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 9.5L12 15L17.5 9.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SearchIcon({ size = 19, color = '#231D1A', strokeWidth = 1.9 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="6.75" stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M16 16L20.5 20.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function HeartIcon({ size = 21, color = '#231D1A', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20.2C11.6 20.2 3.8 14.9 3.8 9.2C3.8 6.45 5.95 4.4 8.55 4.4C10.1 4.4 11.35 5.15 12 6.2C12.65 5.15 13.9 4.4 15.45 4.4C18.05 4.4 20.2 6.45 20.2 9.2C20.2 14.9 12.4 20.2 12 20.2Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShoppingBagIcon({ size = 21, color = '#231D1A', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5.4 8.6H18.6L19.4 18.6C19.5 19.8 18.55 20.8 17.35 20.8H6.65C5.45 20.8 4.5 19.8 4.6 18.6L5.4 8.6Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.6 10.2V7.2C8.6 5.2 10.12 3.6 12 3.6C13.88 3.6 15.4 5.2 15.4 7.2V10.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function UserIcon({ size = 20, color = '#231D1A', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.2" r="3.6" stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M5 19.4C5.7 15.9 8.55 14 12 14C15.45 14 18.3 15.9 19 19.4"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ArrowRightIcon({ size = 15, color = '#FFFFFF', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 12H19.5M14 6.5L19.5 12L14 17.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MenuIcon({ size = 22, color = '#231D1A', strokeWidth = 1.9 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 6.5H20.5M3.5 12H20.5M3.5 17.5H20.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CloseIcon({ size = 22, color = '#231D1A', strokeWidth = 1.9 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 6L18 18M18 6L6 18"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function AllGridIcon({ size = 22, color = '#701125', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="3.5" width="7" height="7" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
      <Rect x="13.5" y="3.5" width="7" height="7" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
      <Rect x="3.5" y="13.5" width="7" height="7" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
      <Rect x="13.5" y="13.5" width="7" height="7" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function LotusIcon({ size = 24, color = '#701125', strokeWidth = 1.65 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Center petal */}
      <Path
        d="M12 18.2C14.8 15.2 15.2 9.9 12 6C8.8 9.9 9.2 15.2 12 18.2Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Left inner petal */}
      <Path
        d="M10.4 17.7C7.6 15.4 6.5 11.4 7.8 8.3C9.6 9.3 10.6 11.2 11 13.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right inner petal */}
      <Path
        d="M13.6 17.7C16.4 15.4 17.5 11.4 16.2 8.3C14.4 9.3 13.4 11.2 13 13.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Left outer petal */}
      <Path
        d="M11.6 18.2C7.4 18.2 3.8 15.7 3 12.1C5.4 11.9 7.6 13.1 8.8 15.1"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right outer petal */}
      <Path
        d="M12.4 18.2C16.6 18.2 20.2 15.7 21 12.1C18.6 11.9 16.4 13.1 15.2 15.1"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CottonIcon({ size = 24, color = '#701125', strokeWidth = 1.65 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Fluffy cotton cloud puffs */}
      <Path
        d="M8.8 15.2C6.4 15.2 4.6 13.6 4.6 11.4C4.6 9.5 6 7.9 7.9 7.7C8.4 5.4 10.1 4 12 4C13.9 4 15.6 5.4 16.1 7.7C18 7.9 19.4 9.5 19.4 11.4C19.4 13.6 17.6 15.2 15.2 15.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Soft inner tuft curve */}
      <Path
        d="M8.4 10.8C9.2 9.4 10.6 8.8 12 8.8C13.4 8.8 14.8 9.4 15.6 10.8"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
      {/* Calyx / sepals */}
      <Path
        d="M7.6 14.6C9.1 15.2 10.7 16 12 17.2C13.3 16 14.9 15.2 16.4 14.6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 17.2V20.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function DesignerIcon({ size = 24, color = '#701125', strokeWidth = 1.65 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Dress / mannequin hourglass silhouette matching reference */}
      <Path
        d="M8.4 4.8L10.3 6.2H13.7L15.6 4.8L16.3 8.4L14.2 11.8L16.9 18.8C13.9 19.7 10.1 19.7 7.1 18.8L9.8 11.8L7.7 8.4L8.4 4.8Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.7 11.8H14.3"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CrownIcon({ size = 24, color = '#701125', strokeWidth = 1.65 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.2 16.8L3.4 8.6L8.2 12.1L12 6.2L15.8 12.1L20.6 8.6L19.8 16.8C17.2 17.6 6.8 17.6 4.2 16.8Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5.4 19.4H18.6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Circle cx="3.3" cy="7.2" r="1.15" stroke={color} strokeWidth={1.3} />
      <Circle cx="12" cy="4.8" r="1.15" stroke={color} strokeWidth={1.3} />
      <Circle cx="20.7" cy="7.2" r="1.15" stroke={color} strokeWidth={1.3} />
    </Svg>
  );
}

export function CollectionsLayersIcon({ size = 24, color = '#701125', strokeWidth = 1.65 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4.4L20 8.8L12 13.2L4 8.8L12 4.4Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path
        d="M4 12.8L12 17.1L20 12.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4 16.4L12 20.6L20 16.4"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Subtle corner mandala/lotus floral watermark matching the luxury Indian motif
 * on the left and right edges of the announcement bar and header.
 */
export function MandalaWatermark({
  size = 120,
  color = '#D89E5D',
  opacity = 0.25,
}: {
  size?: number;
  color?: string;
  opacity?: number;
}) {
  const angles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none" opacity={opacity}>
      <G>
        {angles.map((angle) => (
          <Path
            key={`outer-${angle}`}
            d="M60 6C69 20 71 36 60 50C49 36 51 20 60 6Z"
            fill={color}
            fillOpacity={0.35}
            stroke={color}
            strokeWidth={1}
            transform={`rotate(${angle} 60 60)`}
          />
        ))}
        {angles.map((angle) => (
          <Path
            key={`inner-${angle}`}
            d="M60 20C66 30 67 42 60 54C53 42 54 30 60 20Z"
            stroke={color}
            strokeWidth={1}
            transform={`rotate(${angle + 15} 60 60)`}
          />
        ))}
        <Circle cx="60" cy="60" r="14" stroke={color} strokeWidth={1.2} />
        <Circle cx="60" cy="60" r="6" fill={color} fillOpacity={0.45} />
      </G>
    </Svg>
  );
}

/* ---------------- Home Page Luxury Icons ---------------- */

export function WeaveGridIcon({ size = 34, color = '#7A172B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      {/* Horizontal silk threads */}
      <Path d="M4 10H32M4 18H32M4 26H32" stroke="#C59B57" strokeWidth={2.2} strokeLinecap="round" />
      {/* Vertical woven threads */}
      <Path d="M10 4V32M18 4V32M26 4V32" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
      {/* Woven intersection highlights */}
      <Rect x="8.6" y="8.6" width="2.8" height="2.8" rx="0.5" fill={color} />
      <Rect x="16.6" y="16.6" width="2.8" height="2.8" rx="0.5" fill="#C59B57" />
      <Rect x="24.6" y="8.6" width="2.8" height="2.8" rx="0.5" fill={color} />
      <Rect x="8.6" y="24.6" width="2.8" height="2.8" rx="0.5" fill={color} />
      <Rect x="24.6" y="24.6" width="2.8" height="2.8" rx="0.5" fill={color} />
    </Svg>
  );
}

export function ScissorsSwatchIcon({ size = 34, color = '#7A172B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <Circle cx="10.5" cy="11.5" r="4" stroke={color} strokeWidth={2} />
      <Circle cx="10.5" cy="24.5" r="4" stroke={color} strokeWidth={2} />
      <Path d="M13.8 13.8L29 24.5" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
      <Path d="M13.8 22.2L29 11.5" stroke="#C59B57" strokeWidth={2.1} strokeLinecap="round" />
      <Circle cx="19" cy="18" r="1.4" fill={color} />
      <Path d="M23 7.5L29.5 7.5M26.25 4.25L26.25 10.75" stroke="#C59B57" strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function DiamondGemIcon({ size = 34, color = '#C59B57' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <Path
        d="M9.5 8H26.5L32 14.5L18 30L4 14.5L9.5 8Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        fill="#FFF5DF"
      />
      <Path d="M4 14.5H32" stroke={color} strokeWidth={1.8} />
      <Path d="M13 8L11.5 14.5L18 30L24.5 14.5L23 8" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
}

export function ShieldCheckIcon({ size = 34, color = '#C59B57' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <Path
        d="M18 4.5L29 8.8V17.4C29 24.1 24.2 29.1 18 31.5C11.8 29.1 7 24.1 7 17.4V8.8L18 4.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        fill="#FFF8EA"
      />
      <Path
        d="M13 18.2L16.4 21.6L23.5 14.2"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CalendarIcon({ size = 24, color = '#F3CA85', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M3.5 9.8H20.5" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M8 3V6.8M16 3V6.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M8.5 14L11 16.5L15.8 12.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CheckCircleIcon({
  size = 18,
  bgColor = '#66A63D',
  checkColor = '#FFFFFF',
}: {
  size?: number;
  bgColor?: string;
  checkColor?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Circle cx="10" cy="10" r="9" fill={bgColor} />
      <Path
        d="M6.2 10.3L8.8 12.9L13.9 7.6"
        stroke={checkColor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronLeftIcon({ size = 18, color = '#3A2D28', strokeWidth = 2.2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 6L9 12L15 18"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 18, color = '#3A2D28', strokeWidth = 2.2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6L15 12L9 18"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShoppingCartIcon({ size = 17, color = '#FFFFFF', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 4.5H5.4L7.7 15.2C7.85 15.95 8.5 16.5 9.28 16.5H17.8C18.55 16.5 19.2 15.98 19.36 15.25L20.8 8.5H6.3"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="9.6" cy="19.8" r="1.4" fill={color} />
      <Circle cx="17.4" cy="19.8" r="1.4" fill={color} />
    </Svg>
  );
}

export function MailIcon({ size = 18, color = '#8C7A6B', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5.5" width="18" height="13" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M4 7.2L12 13L20 7.2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HeartFilledIcon({ size = 18, color = '#7A1026' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20.2C11.6 20.2 3.8 14.9 3.8 9.2C3.8 6.45 5.95 4.4 8.55 4.4C10.1 4.4 11.35 5.15 12 6.2C12.65 5.15 13.9 4.4 15.45 4.4C18.05 4.4 20.2 6.45 20.2 9.2C20.2 14.9 12.4 20.2 12 20.2Z"
        fill={color}
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SocialInstagramIcon({ size = 16, color = '#E9C98E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="3.5" width="17" height="17" rx="4.5" stroke={color} strokeWidth={1.7} />
      <Circle cx="12" cy="12" r="3.8" stroke={color} strokeWidth={1.7} />
      <Circle cx="17.2" cy="6.8" r="1.1" fill={color} />
    </Svg>
  );
}

export function SocialFacebookIcon({ size = 16, color = '#E9C98E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 20.5V12.8H16.6L17 9.6H14V7.6C14 6.68 14.28 6.05 15.58 6.05H17.2V3.22C16.92 3.18 15.96 3.1 14.85 3.1C12.52 3.1 10.92 4.52 10.92 7.14V9.6H8.3V12.8H10.92V20.5H14Z"
        fill={color}
      />
    </Svg>
  );
}

export function SocialPinterestIcon({ size = 16, color = '#E9C98E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12.2 3.2C7.4 3.2 5 6.45 5 9.25C5 10.92 5.65 12.42 7.05 12.98C7.28 13.07 7.49 13 7.55 12.75C7.6 12.58 7.72 12.1 7.77 11.9C7.84 11.65 7.81 11.56 7.62 11.34C7.22 10.87 6.96 10.26 6.96 9.4C6.96 6.9 8.83 4.65 11.84 4.65C14.5 4.65 15.97 6.28 15.97 8.45C15.97 11.32 14.7 13.73 12.82 13.73C11.78 13.73 11 12.87 11.25 11.81C11.55 10.55 12.13 9.2 12.13 8.29C12.13 7.47 11.69 6.8 10.78 6.8C9.71 6.8 8.85 7.91 8.85 9.39C8.85 10.33 9.17 10.97 9.17 10.97L7.88 16.43C7.5 18.04 7.83 20.02 7.85 20.22C7.87 20.34 8.02 20.37 8.09 20.27C8.2 20.13 9.5 18.53 9.95 16.92C10.08 16.46 10.68 14.12 10.68 14.12C11.04 14.81 12.1 15.42 13.23 15.42C16.58 15.42 18.85 12.37 18.85 8.27C18.85 5.19 16.24 3.2 12.2 3.2Z"
        fill={color}
      />
    </Svg>
  );
}

export function SocialYoutubeIcon({ size = 16, color = '#E9C98E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="2.8" y="6" width="18.4" height="12" rx="3.4" stroke={color} strokeWidth={1.7} />
      <Path d="M10.2 9.4L15.4 12L10.2 14.6V9.4Z" fill={color} />
    </Svg>
  );
}

export function MinusIcon({ size = 14, color = '#231D1A', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 12H18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function PlusIcon({ size = 14, color = '#231D1A', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 6V18M6 12H18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function TrashIcon({ size = 16, color = '#9E2A35', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.5 7H19.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path
        d="M9.5 7V5.2C9.5 4.54 10.04 4 10.7 4H13.3C13.96 4 14.5 4.54 14.5 5.2V7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Path
        d="M6.8 7L7.6 18.8C7.68 19.7 8.42 20.4 9.32 20.4H14.68C15.58 20.4 16.32 19.7 16.4 18.8L17.2 7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function OrnamentalDivider({ width = 180, color = '#C59B57' }: { width?: number; color?: string }) {
  return (
    <Svg width={width} height={16} viewBox="0 0 180 16" fill="none">
      <Path d="M8 8H72M108 8H172" stroke={color} strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
      <Path
        d="M90 2C93 5.2 94.6 7 90 14C85.4 7 87 5.2 90 2Z"
        stroke={color}
        strokeWidth={1.1}
        fill={color}
        fillOpacity={0.22}
      />
      <Path d="M78 8L82 5.5L86 8L82 10.5L78 8Z" fill={color} fillOpacity={0.65} />
      <Path d="M94 8L98 5.5L102 8L98 10.5L94 8Z" fill={color} fillOpacity={0.65} />
    </Svg>
  );
}

/* ---------------- E-Commerce & Admin Icons ---------------- */

export function StarIcon({ size = 14, color = '#D99B1E', filled = true }: IconProps & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L14.7 8.48L20.75 9.36L16.38 13.62L17.4 19.64L12 16.8L6.6 19.64L7.62 13.62L3.25 9.36L9.3 8.48L12 3Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LockIcon({ size = 18, color = '#6E625B', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="4.5" y="10.5" width="15" height="10" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M8 10.5V7.5C8 5.29 9.79 3.5 12 3.5C14.21 3.5 16 5.29 16 7.5V10.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function EyeIcon({ size = 18, color = '#6E625B', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 12C4.6 7.9 8.1 5.8 12 5.8C15.9 5.8 19.4 7.9 21.5 12C19.4 16.1 15.9 18.2 12 18.2C8.1 18.2 4.6 16.1 2.5 12Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function EyeOffIcon({ size = 18, color = '#6E625B', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 3L21 21M10.4 6.1C10.9 5.9 11.4 5.8 12 5.8C15.9 5.8 19.4 7.9 21.5 12C20.5 13.9 19.1 15.4 17.5 16.4M6.5 7.6C4.9 8.6 3.5 10.1 2.5 12C4.6 16.1 8.1 18.2 12 18.2C13.1 18.2 14.2 18 15.2 17.6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MapPinIcon({ size = 18, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21C12 21 18.5 15.2 18.5 10C18.5 6.4 15.6 3.5 12 3.5C8.4 3.5 5.5 6.4 5.5 10C5.5 15.2 12 21 12 21Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="10" r="2.4" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function PhoneIcon({ size = 18, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.4 4H9.6L11.2 8.2L8.9 9.8C10 12 12 14 14.2 15.1L15.8 12.8L20 14.4V17.6C20 18.9 18.9 20 17.6 20C10.1 19.6 4.4 13.9 4 6.4C4 5.1 5.1 4 6.4 4Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PackageIcon({ size = 19, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M4 7.5L12 12L20 7.5M12 12V21" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function CreditCardIcon({ size = 19, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5.5" width="18" height="13" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M3 10H21M7 14.5H11" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function WalletIcon({ size = 19, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7.5C4 6.1 5.1 5 6.5 5H18.5C19.3 5 20 5.7 20 6.5V18C20 19.1 19.1 20 18 20H6.5C5.1 20 4 18.9 4 17.5V7.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M15.5 11.5H20V14.5H15.5C14.7 14.5 14 13.8 14 13C14 12.2 14.7 11.5 15.5 11.5Z" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function UsersIcon({ size = 19, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="8.5" r="3" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M3.5 19C4.1 15.9 6.3 14.2 9 14.2C11.7 14.2 13.9 15.9 14.5 19" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx="16.5" cy="9.5" r="2.2" stroke={color} strokeWidth={strokeWidth * 0.95} />
      <Path d="M15.5 14.5C17.9 14.6 19.9 16 20.5 18.6" stroke={color} strokeWidth={strokeWidth * 0.95} strokeLinecap="round" />
    </Svg>
  );
}

export function TrendingUpIcon({ size = 19, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3.5 16.5L9.5 10.5L13.5 14.5L20.5 7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M15.5 7.5H20.5V12.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function EditIcon({ size = 16, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 20H8L18.6 9.4C19.4 8.6 19.4 7.4 18.6 6.6L17.4 5.4C16.6 4.6 15.4 4.6 14.6 5.4L4 16V20Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LogoutIcon({ size = 17, color = '#9E2A35', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14.5 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H14.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M10 12H20M16.5 8.5L20 12L16.5 15.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function DashboardIcon({ size = 18, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="3.5" width="7" height="9" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
      <Rect x="13.5" y="3.5" width="7" height="5" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
      <Rect x="13.5" y="11.5" width="7" height="9" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
      <Rect x="3.5" y="15.5" width="7" height="5" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function UploadIcon({ size = 17, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 16V4.5M7.5 9L12 4.5L16.5 9" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M4 16V18.5C4 19.6 4.9 20.5 6 20.5H18C19.1 20.5 20 19.6 20 18.5V16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function ClockIcon({ size = 17, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 7.5V12.2L15.2 14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function AlertTriangleIcon({ size = 17, color = '#B45309', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4L20.8 19.5H3.2L12 4Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <Path d="M12 10V14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx="12" cy="16.8" r="0.8" fill={color} />
    </Svg>
  );
}

export function FilterSlidersIcon({ size = 18, color = '#6E0A21', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 6.5H20M4 12H20M4 17.5H20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx="9" cy="6.5" r="2.1" fill="#FFFDF9" stroke={color} strokeWidth={strokeWidth} />
      <Circle cx="15" cy="12" r="2.1" fill="#FFFDF9" stroke={color} strokeWidth={strokeWidth} />
      <Circle cx="10" cy="17.5" r="2.1" fill="#FFFDF9" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function ListViewIcon({ size = 18, color = '#211915', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 6.5H20M9 12H20M9 17.5H20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx="5" cy="6.5" r="1.2" fill={color} />
      <Circle cx="5" cy="12" r="1.2" fill={color} />
      <Circle cx="5" cy="17.5" r="1.2" fill={color} />
    </Svg>
  );
}

export function RefreshIcon({ size = 15, color = '#6E0A21', strokeWidth = 1.9 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 12A8 8 0 1 1 17.66 6.34L20 8.5M20 4.5V8.5H16"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}



import Svg, { Circle, Path } from 'react-native-svg';

export const BRAND = {
  night: '#3B1678',
  dusk: '#7B5BD6',
  sun: '#FFC46B',
};

// Switchback trail forming an "S": a steady climb that ends at the sun
export const MARK_PATH = 'M 24.5 74 H 56.5 A 12 12 0 0 0 56.5 50 H 40.5 A 12 12 0 0 1 40.5 26 H 60.5';
export const MARK_LENGTH = 32 + 12 * Math.PI + 16 + 12 * Math.PI + 20;
export const MARK_DOT = { cx: 73.5, cy: 26, r: 6.5 };
export const MARK_STROKE = 9;

export function SteadilyMark({ size, color = '#ffffff', sun = BRAND.sun }: { size: number; color?: string; sun?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d={MARK_PATH}
        fill="none"
        stroke={color}
        strokeWidth={MARK_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle {...MARK_DOT} fill={sun} />
    </Svg>
  );
}

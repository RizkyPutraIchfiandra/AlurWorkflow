import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, H, W} from './theme';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const useScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

export const enter = (
  frame: number,
  fps: number,
  delay = 0,
  damping = 14,
  stiffness = 130,
  mass = 0.8,
) =>
  spring({
    frame: Math.max(0, frame - delay * fps),
    fps,
    config: {damping, stiffness, mass},
  });

export const popStyle = (p: number, y = 36, scaleFrom = 1): CSSProperties => ({
  opacity: clamp(p),
  transform: `translateY(${(1 - p) * y}px) scale(${scaleFrom + (1 - scaleFrom) * p})`,
});

export const fillStyle = (p: number, from = 0.9): CSSProperties => ({
  opacity: clamp(p),
  transform: `scale(${from + (1 - from) * p})`,
});

export const Card = ({
  children,
  style,
  bg = C.white,
}: {
  children?: ReactNode;
  style?: CSSProperties;
  bg?: string;
}) => (
  <div
    style={{
      background: bg,
      border: `4px solid ${C.ink}`,
      borderRadius: 32,
      boxShadow: '8px 10px 0 rgba(23,54,77,0.12)',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill = ({
  children,
  bg = C.white,
  color = C.ink,
  style,
  border = true,
}: {
  children: ReactNode;
  bg?: string;
  color?: string;
  style?: CSSProperties;
  border?: boolean;
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      background: bg,
      color,
      border: border ? `3px solid ${C.ink}` : 'none',
      borderRadius: 999,
      padding: '8px 20px',
      fontSize: 26,
      fontWeight: 750,
      lineHeight: 1.15,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </span>
);

export const LogoMark = ({size = 56}: {size?: number}) => (
  <svg viewBox="0 0 64 64" style={{width: size, height: size, display: 'block'}} aria-hidden="true">
    <rect width="64" height="64" rx="18" fill={C.blue} />
    <path d="M15 34.5 49 19l-10 30-9.4-10.2L15 34.5Z" fill="#fff" />
    <path d="m29.6 38.8 19.4-19.8" stroke={C.paleBlue} strokeWidth="3.2" strokeLinecap="round" />
    <path d="m29.6 38.8 1.6 8.6 5.6-5.2" fill={C.orange} />
  </svg>
);

export const Logo = ({size = 56}: {size?: number}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
    <LogoMark size={size} />
    <span
      style={{
        fontSize: size * 0.95,
        fontWeight: 900,
        letterSpacing: '-0.055em',
        lineHeight: 1,
      }}
    >
      Alur
    </span>
  </div>
);

export const Envelope = ({
  width = 64,
  style,
  seal = C.green,
}: {
  width?: number;
  style?: CSSProperties;
  seal?: string;
}) => (
  <svg
    viewBox="0 0 120 84"
    style={{width, height: 'auto', display: 'block', overflow: 'visible', ...style}}
    aria-hidden="true"
  >
    <rect x="4" y="6" width="112" height="72" rx="10" fill={C.cream} stroke={C.ink} strokeWidth="5" />
    <path
      d="M9 14 60 50l51-36"
      fill="none"
      stroke={C.ink}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="60" cy="50" r="10" fill={seal} stroke={C.ink} strokeWidth="4" />
  </svg>
);

export const Star = ({
  size = 40,
  color = C.orange,
  style,
}: {
  size?: number;
  color?: string;
  style?: CSSProperties;
}) => (
  <svg viewBox="0 0 40 40" style={{width: size, height: size, display: 'block', ...style}} aria-hidden="true">
    <path
      d="M20 1c1.6 10.8 8.2 17.4 19 19-10.8 1.6-17.4 8.2-19 19-1.6-10.8-8.2-17.4-19-19C11.8 18.4 18.4 11.8 20 1Z"
      fill={color}
    />
  </svg>
);

export const CheckCircle = ({
  size = 40,
  color = C.mintDark,
  bg = C.mint,
}: {
  size?: number;
  color?: string;
  bg?: string;
}) => (
  <svg viewBox="0 0 40 40" style={{width: size, height: size, display: 'block'}} aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill={bg} stroke={color} strokeWidth="3" />
    <path
      d="m12 20.5 5.4 5.4L28.5 14"
      fill="none"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CrossCircle = ({size = 40}: {size?: number}) => (
  <svg viewBox="0 0 40 40" style={{width: size, height: size, display: 'block'}} aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#fff0e8" stroke={C.red} strokeWidth="3" />
    <path
      d="m14 14 12 12m0-12L14 26"
      fill="none"
      stroke={C.red}
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

export const Bell = ({
  size = 52,
  color = C.ink,
  ring = 0,
}: {
  size?: number;
  color?: string;
  ring?: number;
}) => (
  <svg
    viewBox="0 0 48 48"
    style={{
      width: size,
      height: size,
      display: 'block',
      transform: `rotate(${Math.sin(ring * 14) * 10 * ring}deg)`,
      transformOrigin: '50% 20%',
    }}
    aria-hidden="true"
  >
    <path
      d="M24 7a12 12 0 0 0-12 12v7l-4 6h32l-4-6v-7A12 12 0 0 0 24 7Z"
      fill={C.yellow}
      stroke={color}
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <path d="M19 36a5 5 0 0 0 10 0" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const Lock = ({size = 40, color = C.ink}: {size?: number; color?: string}) => (
  <svg viewBox="0 0 40 40" style={{width: size, height: size, display: 'block'}} aria-hidden="true">
    <rect x="8" y="17" width="24" height="18" rx="5" fill={C.yellow} stroke={color} strokeWidth="3" />
    <path
      d="M13 17v-5a7 7 0 0 1 14 0v5"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <circle cx="20" cy="26" r="2.6" fill={color} />
  </svg>
);

export const Clock = ({size = 36, color = C.ink}: {size?: number; color?: string}) => (
  <svg viewBox="0 0 36 36" style={{width: size, height: size, display: 'block'}} aria-hidden="true">
    <circle cx="18" cy="18" r="15" fill={C.sky} stroke={color} strokeWidth="3" />
    <path
      d="M18 10v8l5.5 3.2"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PEOPLE = {
  maya: {skin: '#ffd9c2', hair: '#4a3229', shirt: C.orange, bg: C.peach, style: 'bun'},
  andi: {skin: '#f6c9a8', hair: '#2d2a2a', shirt: C.accent, bg: C.sky, style: 'short'},
  sari: {skin: '#ffd9c2', hair: '#2f2626', shirt: C.green, bg: C.mint, style: 'long'},
  hendra: {skin: '#f1c3a0', hair: '#9aa7b5', shirt: C.ink, bg: C.paleBlue, style: 'short'},
  nisa: {skin: '#ffd9c2', hair: '#3a2a2a', shirt: C.blue, bg: C.peach, style: 'bob'},
  rina: {skin: '#f6c9a8', hair: '#3a2a2a', shirt: C.orange, bg: C.sky, style: 'bun'},
  budi: {skin: '#f6c9a8', hair: '#2d2a2a', shirt: C.green, bg: C.mint, style: 'short'},
} as const;

export type Person = keyof typeof PEOPLE;

export const Avatar = ({
  who,
  size = 120,
  style,
}: {
  who: Person;
  size?: number;
  style?: CSSProperties;
}) => {
  const p = PEOPLE[who];
  return (
    <svg
      viewBox="0 0 120 120"
      style={{width: size, height: size, display: 'block', flexShrink: 0, ...style}}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="56" fill={p.bg} stroke={C.ink} strokeWidth="4" />
      <path
        d="M22 118c2-26 16-40 38-40s36 14 38 40Z"
        fill={p.shirt}
        stroke={C.ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect x="52" y="76" width="16" height="16" rx="6" fill={p.skin} stroke={C.ink} strokeWidth="3" />
      <ellipse cx="60" cy="54" rx="26" ry="29" fill={p.skin} stroke={C.ink} strokeWidth="3.5" />
      {p.style === 'bun' && <circle cx="60" cy="23" r="12" fill={p.hair} stroke={C.ink} strokeWidth="3" />}
      {p.style === 'long' && (
        <path
          d="M32 50c0-24 12-36 28-36s28 12 28 36v32c-8-2-12-10-12-22-6 4-26 4-32 0 0 12-4 20-12 22Z"
          fill={p.hair}
          stroke={C.ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {p.style === 'bob' && (
        <path
          d="M33 52c0-24 12-38 28-38s28 14 28 38v16c-7 2-11-4-11-14-5 4-29 4-34 0 0 10-4 16-11 14Z"
          fill={p.hair}
          stroke={C.ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {p.style === 'short' && (
        <path
          d="M34 50c0-24 12-36 26-36s26 12 26 36c-6-13-14-18-26-18s-20 5-26 18Z"
          fill={p.hair}
          stroke={C.ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {p.style === 'bun' && (
        <path
          d="M34 49c0-22 12-35 26-35s26 13 26 35c-6-11-14-16-26-16s-20 5-26 16Z"
          fill={p.hair}
          stroke={C.ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      <circle cx="50" cy="55" r="3.2" fill={C.ink} />
      <circle cx="70" cy="55" r="3.2" fill={C.ink} />
      <circle cx="42" cy="63" r="4.5" fill={C.red} opacity="0.45" />
      <circle cx="78" cy="63" r="4.5" fill={C.red} opacity="0.45" />
      <path
        d="M53 66q7 7 14 0"
        fill="none"
        stroke={C.ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const ApprovalStamp = ({p}: {p: number}) => {
  const c = clamp(p);
  return (
    <div
      style={{
        opacity: clamp(p * 2),
        transform: `scale(${1.7 - c * 0.7}) rotate(${-8 + (1 - c) * 10}deg)`,
        transformOrigin: 'right bottom',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          border: `5px solid ${C.mintDark}`,
          outline: `2px solid ${C.mintDark}`,
          outlineOffset: 3,
          borderRadius: 12,
          padding: '5px 12px',
          color: C.mintDark,
          fontWeight: 900,
          fontSize: 24,
          letterSpacing: 1.5,
          background: 'rgba(255,255,255,0.92)',
        }}
      >
        DISETUJUI
      </div>
    </div>
  );
};

const CLOUDS: [number, number, number, number][] = [
  [140, 170, 1.0, 22],
  [820, 80, 0.7, 14],
  [1500, 210, 1.1, 18],
  [420, 520, 0.55, 10],
];

export const Backdrop = ({from = C.base, to = C.sky}: {from?: string; to?: string}) => {
  const {t} = useScene();
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: `linear-gradient(155deg, ${from} 0%, ${to} 100%)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(23,54,77,.09) 3px, transparent 3.2px)',
          backgroundSize: '54px 54px',
          opacity: 0.55,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          left: -300,
          top: -420,
          background: 'radial-gradient(circle, rgba(255,255,255,.9) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        {CLOUDS.map(([x, y, s, sp], i) => {
          const cx = ((x + t * sp) % 2300) - 200;
          return (
            <g
              key={i}
              transform={`translate(${cx} ${y + Math.sin(t * 0.9 + i) * 8}) scale(${s})`}
              fill="#fff"
              opacity={0.62}
            >
              <ellipse cx="0" cy="0" rx="78" ry="30" />
              <ellipse cx="-48" cy="8" rx="50" ry="24" />
              <ellipse cx="52" cy="6" rx="56" ry="26" />
            </g>
          );
        })}
      </svg>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
        preserveAspectRatio="none"
      >
        <path
          d="M0 1010 C 320 910 620 980 960 1000 C 1290 1020 1620 920 1920 970 L1920 1080 L0 1080Z"
          fill="#fff"
          opacity="0.38"
        />
        <path
          d="M0 1050 C 360 980 760 1040 1120 1035 C 1480 1030 1700 990 1920 1010 L1920 1080 L0 1080Z"
          fill="#fff"
          opacity="0.25"
        />
      </svg>
    </div>
  );
};

export const SceneShell = ({
  index,
  from,
  to,
  logo = true,
  dots = true,
  children,
}: {
  index: number;
  from?: string;
  to?: string;
  logo?: boolean;
  dots?: boolean;
  children: ReactNode;
}) => (
  <AbsoluteFill style={{background: C.base}}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: H,
        transform: 'scale(2)',
        transformOrigin: '0 0',
        overflow: 'hidden',
        fontFamily: FONT,
        color: C.ink,
      }}
    >
      <Backdrop from={from} to={to} />
      {children}
      {logo && (
        <div style={{position: 'absolute', left: 64, top: 42}}>
          <Logo size={52} />
        </div>
      )}
      {dots && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 30,
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {Array.from({length: 10}).map((_, i) => (
            <div
              key={i}
              style={{
                width: i === index ? 44 : 14,
                height: 14,
                borderRadius: 999,
                background: i === index ? C.blue : 'rgba(23,54,77,0.2)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  </AbsoluteFill>
);

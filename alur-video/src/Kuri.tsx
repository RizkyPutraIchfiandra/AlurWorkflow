import type {CSSProperties} from 'react';

const C_BLUE = '#cbe6ff';

export const Kuri = ({
  width = 320,
  crop = false,
  blink = false,
  style,
}: {
  width?: number;
  crop?: boolean;
  blink?: boolean;
  style?: CSSProperties;
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={crop ? '112 0 192 220' : '0 0 360 220'}
      fill="none"
      style={{width, height: 'auto', display: 'block', overflow: 'visible', ...style}}
      aria-hidden="true"
    >
      {!crop && <path fill={C_BLUE} d="M45 151C18 96 82 33 143 46c47 10 92-50 148-14 59 38 38 125-21 145-69 24-200 25-225-26Z" />}
      {!crop && <circle cx="269" cy="74" r="42" fill="#ffba99" />}
      {!crop && (
        <g fill="#fff">
          <path d="M9 97q4-16 21-14c4-21 38-24 46 0q21-3 23 14Zm241 23q1-10 16-12c6-29 45-30 51-4q24-3 28 16Z" />
        </g>
      )}
      {!crop && <ellipse cx="185" cy="205" rx="75" ry="6" fill="#b4dbe4" />}
      <g stroke="#173b52" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
        <path
          stroke="#366589"
          strokeWidth="2.8"
          strokeDasharray="4 8"
          d="M9 171c46 17 91-7 73-28-17-20-38 18-3 26q21 5 47-14"
        />
        <path fill="#fffdf2" d="M140 136q-40-33-51-12-3 7 18 19-23-3-22 8 2 15 58 16Z" />
        <path fill="#ff936a" d="M175 93c-31-30-53-11-76-31l4 15-13 6c20 15 47-4 70 24Z" />
        <path fill="#ffbb91" d="M182 92q-33-12-70 13l15 2-2 12q31-18 53-12Z" />
        <path fill="#ffb273" d="m161 163-9 16q-1 7 10 4l17-13m12 2-2 12q5 12 19-10" />
        <path
          fill="#fffdf2"
          d="M119 155c17-14 29-30 37-61 2-39 23-58 57-55 42 4 52 45 35 72-9 14-12 14-17 30-17 54-92 41-112 14Z"
        />
        <path fill="#ffb273" d="M241 87q11-10 27 4-15 11-27 5Z" />
        <g transform="rotate(-12 203 56)">
          <circle cx="199" cy="20" r="6" fill="#ffb288" />
          <path fill="#4481df" d="M155 64c-4-55 79-58 87-8Z" />
          <path d="M199 26q-17 8-16 32" stroke="#245eb9" />
          <path fill="#245eb9" d="M153 59q75-15 110 0 9 9-18 9l-92 1Z" />
          <path fill="#fff" stroke="none" d="m195 38 30-5-17 17-2-7 10-6-13 5Z" />
        </g>
        {blink ? (
          <path d="M203 87q4 4 8 0m18-2q4 4 8 0" strokeWidth="3.4" />
        ) : (
          <path d="M207 84v6m24-9v6" strokeWidth="7" />
        )}
        <path d="M198 96h6m29-3h4" stroke="#ffae8b" strokeWidth="6" />
        <path d="M216 95q4 6 9-1" strokeWidth="2.8" />
        <path fill="#ff936a" d="M154 93q27 30 84 15l-6 15q-49 14-83-16Z" />
        <g transform="rotate(11 218 147)">
          <rect x="178" y="123" width="83" height="54" rx="6" fill="#9ce6c7" />
          <path d="m180 173 30-26m48 26-29-25" strokeWidth="2.6" />
          <path fill="#d9f6e9" d="m180 127 36 28q4 3 8-1l35-27q-1-4-7-4h-66q-5 0-6 4Z" />
          <circle cx="220" cy="151" r="7" fill="#ffb288" strokeWidth="2.4" />
        </g>
        <path
          fill="#fffdf2"
          d="M147 114c-10 21 17 44 42 43q14-1 5-12c12 0 13-10 2-14l-24-13"
        />
        <path d="m194 145-10-4M281 39l10-12m1 21 16-7M67 55v14m-7-7h14" />
      </g>
    </svg>
  );
};

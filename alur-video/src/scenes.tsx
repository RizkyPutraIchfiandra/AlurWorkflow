import type {CSSProperties, ReactNode} from 'react';
import {Easing, interpolate} from 'remotion';
import {C} from './theme';
import {Kuri} from './Kuri';
import {
  ApprovalStamp,
  Avatar,
  Bell,
  Card,
  CheckCircle,
  Clock,
  CrossCircle,
  Envelope,
  Lock,
  Pill,
  SceneShell,
  Star,
  clamp,
  enter,
  fillStyle,
  popStyle,
  useScene,
} from './ui';
import type {Person} from './ui';

const H2 = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <h2
    style={{
      margin: 0,
      fontSize: 58,
      fontWeight: 880,
      letterSpacing: '-0.045em',
      lineHeight: 1.04,
      ...style,
    }}
  >
    {children}
  </h2>
);

export const SceneIntro = () => {
  const {frame, fps, t} = useScene();
  const title = enter(frame, fps, 0.2, 12, 110);
  const tagline = enter(frame, fps, 0.6, 13, 120);
  const badge = enter(frame, fps, 1.0, 14, 140);
  const bubble = enter(frame, fps, 1.35, 11, 160);
  const fly = enter(frame, fps, 0.1, 14, 70);
  const kuriX = interpolate(fly, [0, 1], [-460, 0]);
  const bob = Math.sin(t * 2.4) * 12;
  return (
    <SceneShell index={0} from="#eaf5ff" to="#d7ebff" logo={false}>
      <div
        style={{
          position: 'absolute',
          right: 130,
          top: 95,
          width: 270,
          height: 270,
          borderRadius: '50%',
          background: C.yellow,
          opacity: 0.9,
        }}
      />
      <div style={{position: 'absolute', left: 130, top: 292, width: 880}}>
        <div style={{...popStyle(title, 50), display: 'flex', alignItems: 'center', gap: 22}}>
          <LogoBig />
          <span
            style={{
              fontSize: 214,
              fontWeight: 900,
              letterSpacing: '-0.065em',
              lineHeight: 0.9,
            }}
          >
            Alur
          </span>
        </div>
        <div
          style={{
            ...popStyle(tagline, 40),
            marginTop: 30,
            fontSize: 76,
            fontWeight: 850,
            letterSpacing: '-0.045em',
            lineHeight: 1.02,
          }}
        >
          Lacak tiap pengajuan.
        </div>
        <div style={{...popStyle(badge, 28), marginTop: 40}}>
          <Pill bg={C.ink} color="#fff" border={false} style={{fontSize: 30, padding: '15px 28px'}}>
            <CheckCircle size={34} color={C.mintDark} bg={C.mint} />
            Dari diajukan sampai disetujui
          </Pill>
        </div>
      </div>

      <Envelope
        width={112}
        style={{
          position: 'absolute',
          left: 890 - t * 32,
          top: 760 + Math.sin(t * 1.7) * 14,
          transform: `rotate(${-12 + Math.sin(t * 1.3) * 8}deg)`,
          opacity: 0.9,
        }}
      />
      <Envelope
        width={80}
        seal={C.orange}
        style={{
          position: 'absolute',
          left: 710 - t * 20,
          top: 870 + Math.sin(t * 1.9 + 1) * 12,
          transform: `rotate(${12 + Math.sin(t * 1.5) * 7}deg)`,
          opacity: 0.75,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 1170 + kuriX,
          top: 275 + bob,
          width: 570,
          transform: `rotate(${Math.sin(t * 1.8) * 3 - 5}deg)`,
        }}
      >
        <Kuri width={570} blink={Math.floor(t * 1.5) % 5 === 4} />
      </div>

      <div style={{position: 'absolute', left: 972, top: 158, ...popStyle(bubble, 24, 0.85)}}>
        <div
          style={{
            background: '#fff',
            border: `4px solid ${C.ink}`,
            borderRadius: '34px 34px 34px 8px',
            padding: '20px 30px',
            fontSize: 34,
            fontWeight: 760,
            boxShadow: '8px 10px 0 rgba(23,54,77,0.10)',
          }}
        >
          Halo, aku Kuri! <span style={{color: C.blue}}>Kurir pengajuanmu.</span>
        </div>
      </div>

      <Star size={64} color={C.orange} style={{position: 'absolute', left: 1110, top: 150, transform: `rotate(${t * 20}deg)`}} />
      <Star size={42} color={C.green} style={{position: 'absolute', left: 1780, top: 650, transform: `rotate(${-t * 16}deg)`}} />
      <Star size={34} color={C.accent} style={{position: 'absolute', left: 830, top: 860, transform: `rotate(${t * 24}deg)`}} />
    </SceneShell>
  );
};

const LogoBig = () => (
  <div
    style={{
      width: 150,
      height: 150,
      borderRadius: 42,
      background: C.blue,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: `8px 10px 0 ${C.ink}`,
      flexShrink: 0,
    }}
  >
    <svg viewBox="0 0 64 64" style={{width: 108, height: 108}}>
      <path d="M13 35 51 17 40 50l-11-11-16-4Z" fill="#fff" />
      <path d="m30 38 21-21" stroke={C.paleBlue} strokeWidth="3.6" strokeLinecap="round" />
      <path d="m30 38 1.8 9.5 6.2-5.8" fill={C.orange} />
    </svg>
  </div>
);

export const SceneProblem = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.15, 13, 110);
  const mayaIn = enter(frame, fps, 0.4, 14, 110);
  const amount = enter(frame, fps, 1.15, 11, 160);
  const kuriIn = enter(frame, fps, 6.0, 12, 90);
  const chats: [string, string, number, number][] = [
    ['Sudah sampai mana?', C.sky, 5.2, -2],
    ['Siapa yang setuju?', C.peach, 6.3, 2],
    ['Berapa lama?', C.mint, 7.4, -1],
  ];
  return (
    <SceneShell index={1} from="#fff7ee" to="#ffdbc5">
      <div style={{position: 'absolute', left: 110, top: 122}}>
        <Pill>Masalahnya</Pill>
        <H2 style={{marginTop: 16, ...popStyle(head, 30)}}>
          Pengajuan jalan, <br /> kabarnya tertinggal.
        </H2>
      </div>

      <div style={{position: 'absolute', left: 120, top: 450, width: 790, height: 480, ...popStyle(mayaIn, 50)}}>
        <div style={{position: 'absolute', left: 0, top: 310, width: 710, height: 32, background: C.ink, borderRadius: 20}} />
        <div style={{position: 'absolute', left: 70, top: 342, width: 26, height: 118, background: C.ink, borderRadius: 12}} />
        <div style={{position: 'absolute', left: 620, top: 342, width: 26, height: 118, background: C.ink, borderRadius: 12}} />
        <div style={{position: 'absolute', left: 430, top: 170, width: 210, height: 140, background: C.ink, borderRadius: 18}} />
        <div style={{position: 'absolute', left: 446, top: 186, width: 178, height: 108, background: C.sky, borderRadius: 8}}>
          <div style={{width: 72, height: 12, borderRadius: 8, background: C.accent, margin: '22px 0 0 18px'}} />
          <div style={{width: 110, height: 10, borderRadius: 8, background: C.paleBlue, margin: '10px 0 0 18px'}} />
        </div>
        <div style={{position: 'absolute', left: 398, top: 302, width: 274, height: 16, background: C.inkSoft, borderRadius: 10}} />
        <div style={{position: 'absolute', left: 18, top: 80}}>
          <Avatar who="maya" size={280} />
        </div>
        <div style={{position: 'absolute', left: 255, top: 0, width: 510, ...popStyle(amount, 34, 0.92)}}>
          <Card bg={C.cream} style={{padding: '22px 26px'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <Envelope width={58} />
              <div>
                <div style={{fontSize: 23, color: C.muted, fontWeight: 720}}>Pengajuan pembelian</div>
                <div style={{fontSize: 29, fontWeight: 820}}>Monitor 27 inci · 1 unit</div>
              </div>
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 60,
                fontWeight: 900,
                letterSpacing: '-0.045em',
                color: C.blue,
                lineHeight: 1,
              }}
            >
              Rp12.000.000
            </div>
          </Card>
        </div>
      </div>

      <div style={{position: 'absolute', right: 110, top: 235, width: 720}}>
        {chats.map(([text, bg, delay, rotate]) => {
          const p = enter(frame, fps, delay, 10, 170);
          return (
            <div
              key={text}
              style={{
                ...popStyle(p, 30, 0.92),
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: 28,
              }}
            >
              <div
                style={{
                  background: bg,
                  border: `4px solid ${C.ink}`,
                  borderRadius: '30px 30px 6px 30px',
                  padding: '18px 28px',
                  fontSize: 38,
                  fontWeight: 800,
                  boxShadow: '7px 9px 0 rgba(23,54,77,0.10)',
                  transform: `rotate(${rotate}deg)`,
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.7)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 14,
                    fontSize: 32,
                    fontWeight: 900,
                    color: C.blue,
                    verticalAlign: 'middle',
                  }}
                >
                  ?
                </span>
                {text}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          right: 30,
          bottom: 96,
          width: 350,
          ...popStyle(kuriIn, 60, 0.85),
          transform: `rotate(${Math.sin(t * 2) * 4 - 6}deg)`,
        }}
      >
        <Kuri width={340} />
      </div>
    </SceneShell>
  );
};

export const SceneForm = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const win = enter(frame, fps, 0.25, 14, 90);
  const kuriIn = enter(frame, fps, 0.6, 12, 110);
  const fields = [
    ['Nama barang', 'Monitor 27 inci', 0.8],
    ['Jumlah', '1 unit', 1.8],
    ['Total', 'Rp12.000.000', 2.8],
    ['Kategori', 'Pembelian', 3.8],
    ['Alasan', 'Untuk tim desain', 4.8],
  ] as const;
  const steps: [string, string, string, string, number, Person][] = [
    ['Supervisor', 'Andi Wijaya', '24 jam', C.sky, 6.4, 'andi'],
    ['Manajer', 'Sari Lestari', '48 jam', C.mint, 7.6, 'sari'],
    ['Direktur', 'Hendra Kusuma', '72 jam', C.peach, 8.8, 'hendra'],
  ];
  const sendPulse = enter(frame, fps, 10.6, 10, 150);
  const sendGlow = t > 10.6 ? Math.sin((t - 10.6) * 5) * 0.5 + 0.5 : 0;
  return (
    <SceneShell index={2} from="#eefaf6" to="#d9f1ff">
      <div style={{position: 'absolute', left: 110, top: 112}}>
        <Pill bg={C.white}>Formulir pengajuan</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>Semua jelas sebelum dikirim.</H2>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 90,
          top: 55,
          width: 275,
          ...popStyle(kuriIn, 40, 0.85),
          transform: `rotate(${Math.sin(t * 2.2) * 4 + 3}deg)`,
        }}
      >
        <Kuri width={270} blink={Math.floor(t * 1.5) % 5 === 4} />
      </div>

      <div style={{position: 'absolute', left: 110, top: 248, width: 1700, ...popStyle(win, 50, 0.97)}}>
        <Card style={{padding: 0, overflow: 'hidden', borderRadius: 30}}>
          <div
            style={{
              height: 72,
              background: C.sky,
              borderBottom: `4px solid ${C.ink}`,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '0 28px',
            }}
          >
            <span style={{width: 20, height: 20, borderRadius: 99, background: C.red, border: `2px solid ${C.ink}`}} />
            <span style={{width: 20, height: 20, borderRadius: 99, background: C.yellow, border: `2px solid ${C.ink}`}} />
            <span style={{width: 20, height: 20, borderRadius: 99, background: C.green, border: `2px solid ${C.ink}`}} />
            <strong style={{marginLeft: 14, fontSize: 27, fontWeight: 800}}>Pengajuan baru · Pembelian</strong>
            <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12}}>
              <Avatar who="maya" size={44} />
              <span style={{fontSize: 24, fontWeight: 720}}>Maya Utami</span>
            </div>
          </div>

          <div style={{display: 'flex', gap: 30, padding: '24px 36px 24px'}}>
            <div style={{width: 860}}>
              {fields.map(([label, value, delay]) => {
                const p = enter(frame, fps, delay, 14, 150);
                return (
                  <div key={label} style={{marginBottom: 10}}>
                    <div style={{fontSize: 20, fontWeight: 750, color: C.muted, margin: '0 0 4px 4px'}}>{label}</div>
                    <div
                      style={{
                        height: 58,
                        borderRadius: 14,
                        border: `3px solid ${label === 'Total' ? C.blue : C.line}`,
                        background: label === 'Total' ? '#f3f8ff' : C.base,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 20px',
                        fontSize: 27,
                        fontWeight: label === 'Total' ? 880 : 720,
                        color: label === 'Total' ? C.blue : C.ink,
                        boxSizing: 'border-box',
                      }}
                    >
                      <span style={{...popStyle(p, 10, 0.96)}}>{value}</span>
                    </div>
                  </div>
                );
              })}
              <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 12}}>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 760,
                    padding: '11px 24px',
                    borderRadius: 14,
                    border: `3px solid ${C.ink}`,
                    background: C.white,
                  }}
                >
                  Simpan draf
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 800,
                    padding: '11px 26px',
                    borderRadius: 14,
                    border: `3px solid ${C.ink}`,
                    background: C.blue,
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    transform: `scale(${1 + sendPulse * 0.03 + sendGlow * 0.02})`,
                    boxShadow: `0 0 0 ${sendGlow * 10}px rgba(68,129,223,0.18)`,
                  }}
                >
                  Kirim pengajuan <span style={{fontSize: 28}}>→</span>
                </div>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                background: C.base,
                border: `3px solid ${C.line}`,
                borderRadius: 24,
                padding: '18px 22px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <strong style={{fontSize: 32, fontWeight: 850}}>Jalur persetujuan</strong>
                <Pill bg={C.mint} style={{fontSize: 20, padding: '6px 14px'}}>
                  Aturan v1
                </Pill>
              </div>
              <div style={{fontSize: 21, color: C.muted, fontWeight: 650, marginTop: 4}}>
                Terlihat langsung saat mengisi
              </div>
              <div style={{marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12}}>
                {steps.map(([role, name, hours, tone, delay, who], i) => {
                  const p = enter(frame, fps, delay, 12, 160);
                  const active = p > 0.5 && (i === 2 || t < steps[i + 1][4] + 0.3);
                  return (
                    <div
                      key={role}
                      style={{
                        ...popStyle(p, 24, 0.92),
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        background: C.white,
                        border: `3px solid ${active ? C.blue : C.line}`,
                        borderRadius: 18,
                        padding: '9px 14px',
                        boxShadow: active ? `0 0 0 5px rgba(68,129,223,0.12)` : 'none',
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          background: tone,
                          border: `3px solid ${C.ink}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 21,
                          fontWeight: 900,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </div>
                      <Avatar who={who} size={58} />
                      <div style={{flex: 1}}>
                        <div style={{fontSize: 27, fontWeight: 820, lineHeight: 1.05}}>{role}</div>
                        <div style={{fontSize: 20, color: C.muted, fontWeight: 650}}>{name}</div>
                      </div>
                      <Pill bg={C.cream} style={{fontSize: 20, padding: '5px 12px'}}>
                        <Clock size={22} /> {hours}
                      </Pill>
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 21,
                  fontWeight: 720,
                  color: C.blue,
                  ...popStyle(sendPulse, 14),
                }}
              >
                <CheckCircle size={28} /> Total di atas Rp10 juta → Direktur ikut meninjau
              </div>
            </div>
          </div>
        </Card>
      </div>
    </SceneShell>
  );
};

const MiniStep = ({
  n,
  role,
  name,
  hours,
  bg,
  highlight = false,
}: {
  n: number;
  role: string;
  name: string;
  hours: string;
  bg: string;
  highlight?: boolean;
}) => (
  <div
    style={{
      flex: 1,
      background: C.white,
      border: `3px solid ${highlight ? C.ink : C.line}`,
      boxShadow: highlight ? `0 0 0 6px rgba(255,146,106,0.22)` : 'none',
      borderRadius: 18,
      padding: '12px 10px',
      textAlign: 'center',
      minWidth: 0,
    }}
  >
    <div
      style={{
        width: 42,
        height: 42,
        borderRadius: '50%',
        background: bg,
        border: `3px solid ${C.ink}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 8px',
        fontWeight: 900,
        fontSize: 22,
      }}
    >
      {n}
    </div>
    <div style={{fontSize: 23, fontWeight: 850, lineHeight: 1.05}}>{role}</div>
    <div style={{fontSize: 18, color: C.muted, fontWeight: 650, whiteSpace: 'nowrap'}}>{name}</div>
    <div style={{fontSize: 17, color: C.blue, fontWeight: 800, marginTop: 4}}>{hours}</div>
  </div>
);

const ArrowMini = ({show}: {show: number}) => (
  <div
    style={{
      width: 34,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 34,
      fontWeight: 900,
      color: C.ink,
      opacity: clamp(show),
      transform: `translateX(${(1 - clamp(show)) * -10}px)`,
      flexShrink: 0,
    }}
  >
    →
  </div>
);

export const SceneRule = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const left = enter(frame, fps, 0.7, 13, 120);
  const right = enter(frame, fps, 5.8, 13, 120);
  const divider = enter(frame, fps, 6.4, 11, 170);
  const direkturHi = enter(frame, fps, 7.0, 11, 170);
  const version = enter(frame, fps, 11.3, 13, 130);
  const version2 = enter(frame, fps, 12.2, 13, 130);
  const kuriIn = enter(frame, fps, 0.5, 12, 110);
  return (
    <SceneShell index={3} from="#f3f9ff" to="#e6f7ee">
      <div style={{position: 'absolute', left: 110, top: 112, width: 1440}}>
        <Pill bg={C.white}>Aturan perusahaan</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>
          Aturan menentukan siapa yang menandatangani.
        </H2>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 70,
          top: 55,
          width: 260,
          ...popStyle(kuriIn, 44, 0.85),
          transform: `rotate(${Math.sin(t * 2) * 4 - 4}deg)`,
        }}
      >
        <Kuri width={255} />
      </div>

      <div style={{position: 'absolute', left: 120, top: 300, width: 700, ...popStyle(left, 55, 0.94)}}>
        <Card bg="#f2fbf6" style={{padding: '26px 26px 22px'}}>
          <Pill bg={C.mint} style={{fontSize: 22, padding: '6px 16px'}}>
            Sampai Rp10.000.000
          </Pill>
          <div style={{display: 'flex', alignItems: 'stretch', gap: 8, marginTop: 20}}>
            <MiniStep n={1} role="Supervisor" name="Andi" hours="24 jam" bg={C.sky} />
            <ArrowMini show={enter(frame, fps, 1.3, 12, 160)} />
            <MiniStep n={2} role="Manajer" name="Sari" hours="48 jam" bg={C.mint} />
          </div>
          <div
            style={{
              marginTop: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 25,
              fontWeight: 760,
              color: C.muted,
            }}
          >
            <CrossCircle size={36} /> Direktur tidak perlu
          </div>
        </Card>
      </div>

      <div style={{position: 'absolute', left: 1100, top: 300, width: 700, ...popStyle(right, 55, 0.94)}}>
        <Card bg="#fff4ec" style={{padding: '26px 26px 22px'}}>
          <Pill bg={C.peach} style={{fontSize: 22, padding: '6px 16px'}}>
            Rp10.000.001 ke atas
          </Pill>
          <div style={{display: 'flex', alignItems: 'stretch', gap: 6, marginTop: 20}}>
            <MiniStep n={1} role="Supervisor" name="Andi" hours="24 jam" bg={C.sky} />
            <ArrowMini show={enter(frame, fps, 6.1, 12, 160)} />
            <MiniStep n={2} role="Manajer" name="Sari" hours="48 jam" bg={C.mint} />
            <ArrowMini show={enter(frame, fps, 6.7, 12, 160)} />
            <MiniStep
              n={3}
              role="Direktur"
              name="Hendra"
              hours="72 jam"
              bg={C.peach}
              highlight={direkturHi > 0.4}
            />
          </div>
          <div
            style={{
              marginTop: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 25,
              fontWeight: 800,
              color: C.ink,
            }}
          >
            <CheckCircle size={36} /> Direktur ikut memutuskan
          </div>
        </Card>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 885,
          top: 415,
          width: 150,
          ...popStyle(divider, 20, 0.7),
          background: C.white,
          border: `4px solid ${C.ink}`,
          borderRadius: 24,
          padding: '14px 8px',
          textAlign: 'center',
          boxShadow: '7px 9px 0 rgba(23,54,77,0.12)',
          transform: `rotate(-4deg) scale(${0.7 + clamp(divider) * 0.3})`,
        }}
      >
        <div style={{fontSize: 20, fontWeight: 760, color: C.muted}}>pembeda</div>
        <div style={{fontSize: 38, fontWeight: 900, color: C.red, lineHeight: 1.05}}>Rp1</div>
        <div style={{fontSize: 28, fontWeight: 900}}>→</div>
      </div>

      <div style={{position: 'absolute', left: 120, top: 762, width: 700, ...popStyle(version, 36, 0.95)}}>
        <Card bg={C.white} style={{padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 18}}>
          <Lock size={54} />
          <div style={{flex: 1}}>
            <div style={{fontSize: 22, fontWeight: 700, color: C.muted}}>Pengajuan yang sudah berjalan</div>
            <div style={{fontSize: 32, fontWeight: 860}}>Tetap memakai aturan v1</div>
          </div>
          <Pill bg={C.ink} color="#fff" border={false} style={{fontSize: 24}}>
            v1
          </Pill>
        </Card>
      </div>

      <div style={{position: 'absolute', left: 1100, top: 762, width: 700, ...popStyle(version2, 36, 0.95)}}>
        <Card bg="#fff8ef" style={{padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 18}}>
          <Star size={50} color={C.orange} />
          <div style={{flex: 1}}>
            <div style={{fontSize: 22, fontWeight: 700, color: C.muted}}>Pengajuan baru</div>
            <div style={{fontSize: 32, fontWeight: 860}}>Langsung memakai aturan v2</div>
          </div>
          <Pill bg={C.blue} color="#fff" border={false} style={{fontSize: 24}}>
            v2
          </Pill>
        </Card>
      </div>
    </SceneShell>
  );
};

export const SceneApprove = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const stations: {
    who: Person;
    name: string;
    role: string;
    hours: string;
    note: string;
    x: number;
    arrive: number;
    stamp: number;
    bg: string;
  }[] = [
    {
      who: 'andi',
      name: 'Andi Wijaya',
      role: 'Supervisor',
      hours: '24 jam',
      note: 'Memeriksa kebutuhan',
      x: 140,
      arrive: 1.8,
      stamp: 3.2,
      bg: C.sky,
    },
    {
      who: 'sari',
      name: 'Sari Lestari',
      role: 'Manajer',
      hours: '48 jam',
      note: 'Di atas Rp10 juta → Direktur',
      x: 745,
      arrive: 7.8,
      stamp: 9.2,
      bg: C.mint,
    },
    {
      who: 'hendra',
      name: 'Hendra Kusuma',
      role: 'Direktur',
      hours: '72 jam',
      note: 'Lanjut ke Finance',
      x: 1350,
      arrive: 13.6,
      stamp: 15.0,
      bg: C.peach,
    },
  ];
  const times = [0.2, 1.8, 4.8, 7.8, 11.2, 13.6, 19.2, 20.4];
  const xs = [-170, 380, 380, 975, 975, 1580, 1680, 2150];
  const kx = interpolate(t, times, xs, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const ky = 770 + Math.sin(t * 5.2) * 7;
  const noteP = enter(frame, fps, 17.0, 12, 140);
  return (
    <SceneShell index={4} from="#eef8ff" to="#d9ecff">
      <div style={{position: 'absolute', left: 110, top: 118}}>
        <Pill bg={C.white}>Perjalanan pengajuan</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>
          Dari Supervisor ke Direktur.
        </H2>
      </div>

      <div style={{position: 'absolute', right: 110, top: 150, display: 'flex', gap: 12}}>
        {['Supervisor', 'Manajer', 'Direktur'].map((label, i) => {
          const s = stations[i];
          const done = t >= s.stamp;
          const active = t >= s.arrive && !done;
          const p = enter(frame, fps, s.stamp, 12, 190);
          const doneScale = done
            ? 1 + (p > 0 ? Math.sin(clamp((t - s.stamp) / 0.45) * Math.PI) * 0.12 : 0)
            : 1;
          return (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 999,
                border: `3px solid ${done ? C.mintDark : active ? C.blue : C.ink}`,
                background: done ? C.mint : active ? C.sky : C.white,
                color: done ? C.mintDark : C.ink,
                fontSize: 23,
                fontWeight: 800,
                transform: `scale(${doneScale})`,
              }}
            >
              {done ? <CheckCircle size={26} /> : <span>{i + 1}</span>} {label}
            </div>
          );
        })}
      </div>

      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <path
          d="M -60 790 C 220 840 620 720 975 790 C 1330 860 1660 730 1990 790"
          fill="none"
          stroke={C.paleBlue}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="2 28"
        />
        <path
          d="M -60 790 C 220 840 620 720 975 790"
          fill="none"
          stroke={C.accent}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="18 22"
          strokeDashoffset={-t * 60}
          opacity={0.65}
        />
      </svg>

      {stations.map((s, i) => {
        const p = enter(frame, fps, 0.35 + i * 0.18, 13, 120);
        const done = t >= s.stamp;
        const active = t >= s.arrive && !done;
        const pulse = done ? Math.sin(clamp((t - s.stamp) / 0.55) * Math.PI) * 0.04 : active ? 0.025 : 0;
        const stampP = enter(frame, fps, s.stamp, 11, 230);
        return (
          <div
            key={s.role}
            style={{
              position: 'absolute',
              left: s.x,
              top: 285,
              width: 430,
              ...popStyle(p, 46, 0.94),
              transform: `translateY(${(1 - p) * 46}px) scale(${(0.94 + p * 0.06) * (1 + pulse)})`,
            }}
          >
            <Card
              bg={done ? '#f2fbf6' : active ? '#f7fbff' : C.white}
              style={{
                height: 390,
                padding: '22px 22px 18px',
                boxSizing: 'border-box',
                position: 'relative',
                borderColor: done ? C.mintDark : active ? C.blue : C.ink,
                boxShadow: active ? `0 0 0 8px rgba(68,129,223,0.14)` : '8px 10px 0 rgba(23,54,77,0.12)',
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <Pill bg={s.bg} style={{fontSize: 22, padding: '6px 14px'}}>
                  {s.role}
                </Pill>
                <Pill bg={done ? C.mint : C.cream} style={{fontSize: 20, padding: '5px 12px'}}>
                  <Clock size={22} /> {s.hours}
                </Pill>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 18}}>
                <Avatar who={s.who} size={116} />
                <div>
                  <div style={{fontSize: 31, fontWeight: 860, lineHeight: 1.06}}>{s.name}</div>
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 20,
                      fontWeight: 750,
                      color: done ? C.mintDark : C.muted,
                    }}
                  >
                    {done ? 'Disetujui' : active ? 'Sedang ditinjau' : 'Menunggu'}
                  </div>
                </div>
              </div>
              <div
                style={{
                  marginTop: 22,
                  padding: '12px 14px',
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.75)',
                  border: `2px solid ${C.line}`,
                  fontSize: 21,
                  fontWeight: 680,
                  color: C.muted,
                  lineHeight: 1.25,
                  minHeight: 54,
                }}
              >
                {s.note}
              </div>
              <div style={{position: 'absolute', right: 14, bottom: 14, zIndex: 3}}>
                <ApprovalStamp p={stampP} />
              </div>
            </Card>
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: kx,
          top: ky,
          width: 210,
          transform: 'translateX(-50%)',
          zIndex: 5,
        }}
      >
        <div style={{transform: `rotate(${Math.sin(t * 6) * 4}deg)`}}>
          <Kuri width={205} blink={Math.floor(t * 1.5) % 5 === 4} />
        </div>
        <Envelope
          width={60}
          style={{
            position: 'absolute',
            right: -4,
            top: 6,
            transform: `rotate(${12 + Math.sin(t * 6) * 8}deg)`,
          }}
        />
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, bottom: 74, display: 'flex', justifyContent: 'center'}}>
        <div style={{...popStyle(noteP, 20, 0.9)}}>
          <Pill bg={C.ink} color="#fff" border={false} style={{fontSize: 25, padding: '11px 24px'}}>
            <CheckCircle size={30} /> Setiap keputusan tercatat lengkap dengan waktunya
          </Pill>
        </div>
      </div>

      <Celebration start={15.2} />
    </SceneShell>
  );
};

const Celebration = ({start}: {start: number}) => {
  const {t} = useScene();
  const p = clamp((t - start) / 2.0);
  if (p <= 0 || p >= 1) return null;
  const pieces = [
    [-340, -220, C.orange, 42],
    [-260, -330, C.accent, 36],
    [-120, -360, C.green, 40],
    [40, -380, C.peach, 44],
    [190, -320, C.orange, 34],
    [320, -230, C.blue, 38],
    [-390, -70, C.green, 30],
    [390, -90, C.peach, 36],
    [-200, 60, C.blue, 34],
    [220, 80, C.orange, 32],
  ] as const;
  return (
    <div style={{position: 'absolute', left: 960, top: 450, width: 0, height: 0, zIndex: 8}}>
      {pieces.map(([dx, dy, color, size], i) => (
        <Star
          key={i}
          size={size}
          color={color}
          style={{
            position: 'absolute',
            left: dx * p,
            top: dy * p + p * p * 130,
            opacity: 1 - p,
            transform: `rotate(${p * 260 + i * 25}deg)`,
          }}
        />
      ))}
    </div>
  );
};

export const SceneRevision = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const manager = enter(frame, fps, 0.25, 14, 100);
  const maya = enter(frame, fps, 0.5, 14, 110);
  const admin = enter(frame, fps, 7.7, 13, 120);
  const revisePulse = enter(frame, fps, 3.0, 10, 180);
  const note = 'Lampiran penawaran belum lengkap.';
  const count = Math.floor(clamp((t - 1.3) / 1.7) * note.length);
  const fixed = t >= 5.6;
  const resubmitted = t >= 6.5;
  const loopVisible = t >= 3.0;
  const kx = interpolate(
    t,
    [0, 3.1, 5.5, 7.4, 8.8, 12.8],
    [1420, 1420, 430, 430, 1115, 1115],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)},
  );
  const arc = t > 3.1 && t < 5.5 ? Math.sin(clamp((t - 3.1) / 2.4) * Math.PI) * 150 : 0;
  const ky = interpolate(t, [0, 3.1, 5.5, 7.4, 8.8, 12.8], [300, 300, 560, 560, 640, 640], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  }) - arc;
  const kuriRot = t > 3.1 && t < 5.5 ? -12 : Math.sin(t * 2.4) * 4;
  return (
    <SceneShell index={5} from="#fff7ee" to="#ffe3d2">
      <div style={{position: 'absolute', left: 110, top: 112}}>
        <Pill bg={C.white}>Revisi dan pengalihan</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>
          Revisi atau alihkan, tetap tercatat.
        </H2>
      </div>

      <div style={{position: 'absolute', left: 560, top: 230, width: 800, ...popStyle(manager, 50, 0.95)}}>
        <Card style={{padding: '22px 26px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <Avatar who="sari" size={82} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 30, fontWeight: 860}}>Sari Lestari · Manajer</div>
              <div style={{fontSize: 22, color: C.muted, fontWeight: 650}}>Meninjau pengajuan Maya</div>
            </div>
            <Pill bg={C.cream} style={{fontSize: 20, padding: '5px 12px'}}>
              <Clock size={22} /> 48 jam
            </Pill>
          </div>
          <div
            style={{
              marginTop: 16,
              minHeight: 92,
              borderRadius: 18,
              border: `3px solid ${C.red}`,
              background: '#fff8f2',
              padding: '14px 18px',
              fontSize: 28,
              fontWeight: 720,
              lineHeight: 1.35,
              boxSizing: 'border-box',
            }}
          >
            {note.slice(0, count)}
            {count < note.length && t > 1.3 && (
              <span style={{color: C.red, fontWeight: 900}}>|</span>
            )}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 16}}>
            <Pill bg={C.white} style={{fontSize: 23, padding: '11px 20px'}}>
              Setujui
            </Pill>
            <Pill
              bg={C.red}
              border={false}
              style={{
                fontSize: 23,
                padding: '11px 22px',
                transform: `scale(${1 + (revisePulse > 0 ? Math.sin(clamp((t - 3) / 0.5) * Math.PI) * 0.07 : 0)})`,
                boxShadow: '4px 5px 0 rgba(23,54,77,0.16)',
              }}
            >
              Minta revisi
            </Pill>
            <Pill bg={C.white} style={{fontSize: 23, padding: '11px 20px'}}>
              Tolak
            </Pill>
          </div>
        </Card>
      </div>

      {loopVisible && (
        <svg
          viewBox="0 0 1920 1080"
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 2}}
        >
          <path
            d="M 580 500 C 270 500 170 610 300 640"
            fill="none"
            stroke={C.red}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="18 18"
            strokeDashoffset={-t * 50}
            opacity={clamp((t - 3.0) * 3)}
          />
          <path
            d="M 282 618 L 304 648 L 328 614"
            fill="none"
            stroke={C.red}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={clamp((t - 3.4) * 3)}
          />
        </svg>
      )}

      <div
        style={{
          position: 'absolute',
          left: 190,
          top: 560,
          fontSize: 24,
          fontWeight: 760,
          color: C.red,
          opacity: clamp((t - 3.8) * 2),
        }}
      >
        Revisi → perbaiki → kirim ulang
      </div>

      <div style={{position: 'absolute', left: 120, top: 650, width: 560, ...popStyle(maya, 44, 0.95)}}>
        <Card bg={fixed ? '#f2fbf6' : C.white} style={{padding: '20px 22px', borderColor: fixed ? C.mintDark : C.ink}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <Avatar who="maya" size={76} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 28, fontWeight: 860}}>Maya Utami · Pemohon</div>
              <div style={{fontSize: 21, color: fixed ? C.mintDark : C.muted, fontWeight: 700}}>
                {resubmitted ? 'Dikirim ulang ke Supervisor' : fixed ? 'Lampiran diperbarui' : 'Menunggu perbaikan'}
              </div>
            </div>
            {fixed && <CheckCircle size={42} />}
          </div>
          <div style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 12}}>
            <Envelope width={56} seal={fixed ? C.green : C.orange} />
            <div style={{fontSize: 21, fontWeight: 680, color: C.muted, lineHeight: 1.25}}>
              Penawaran diperbarui · alasan revisi tersimpan di riwayat.
            </div>
          </div>
        </Card>
      </div>

      <div style={{position: 'absolute', left: 1190, top: 610, width: 620, ...popStyle(admin, 50, 0.94)}}>
        <Card bg="#fff8ef" style={{padding: '22px 24px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <Avatar who="rina" size={74} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 28, fontWeight: 860}}>Admin · Rina Hartono</div>
              <div style={{fontSize: 21, color: C.muted, fontWeight: 680}}>Alihkan tugas dengan alasan</div>
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 18}}>
            <Avatar who="andi" size={58} />
            <div style={{fontSize: 26, fontWeight: 700}}>Andi</div>
            <div style={{fontSize: 32, fontWeight: 900, color: C.blue}}>→</div>
            <Avatar who="budi" size={58} />
            <div style={{fontSize: 26, fontWeight: 700}}>Budi</div>
            <div style={{marginLeft: 'auto'}}>
              <Pill bg={C.mint} style={{fontSize: 20, padding: '6px 12px'}}>
                <Lock size={22} /> 48 jam
              </Pill>
            </div>
          </div>
          <div style={{marginTop: 12, fontSize: 21, fontWeight: 720, color: C.muted}}>
            Tenggat tetap sama, penerima baru langsung dapat notifikasi.
          </div>
        </Card>
      </div>

      <div
        style={{
          position: 'absolute',
          left: kx,
          top: ky,
          width: 190,
          transform: 'translateX(-50%)',
          zIndex: 6,
        }}
      >
        <div style={{transform: `rotate(${kuriRot}deg)`}}>
          <Kuri width={185} blink={Math.floor(t * 1.5) % 5 === 4} />
        </div>
        {t > 3.1 && t < 5.5 && (
          <Envelope
            width={56}
            style={{position: 'absolute', right: -4, top: 2, transform: `rotate(${16 + Math.sin(t * 7) * 8}deg)`}}
          />
        )}
      </div>
    </SceneShell>
  );
};

export const SceneFinance = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const nisa = enter(frame, fps, 0.35, 14, 110);
  const card = enter(frame, fps, 1.15, 12, 150);
  const kuriIn = enter(frame, fps, 0.7, 12, 110);
  const ring = clamp((t - 0.4) / 1.1) * (t < 2.0 ? 1 : 0);
  const rows: [string, string, string, number][] = [
    ['Nominal', 'Rp12.000.000', C.sky, 5.0],
    ['Lampiran', '3 berkas', C.peach, 6.1],
    ['Riwayat', '3 keputusan', C.mint, 7.2],
  ];
  const noApprove = enter(frame, fps, 8.8, 11, 160);
  return (
    <SceneShell index={6} from="#f0fbf5" to="#dff2ff">
      <div style={{position: 'absolute', left: 110, top: 112}}>
        <Pill bg={C.white}>Selesai</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>Satu notifikasi, semua jelas.</H2>
      </div>

      <div style={{position: 'absolute', left: 130, top: 420, ...popStyle(nisa, 44, 0.92)}}>
        <Avatar who="nisa" size={300} />
        <div style={{marginTop: -8, marginLeft: 20}}>
          <Pill bg={C.blue} color="#fff" border={false} style={{fontSize: 24}}>
            Nisa Putri · Finance
          </Pill>
        </div>
      </div>

      <div style={{position: 'absolute', left: 60, top: 820, width: 320, ...popStyle(kuriIn, 50, 0.85)}}>
        <div style={{transform: `rotate(${Math.sin(t * 2.2) * 4 - 5}deg)`}}>
          <Kuri width={300} blink={Math.floor(t * 1.5) % 5 === 4} />
        </div>
      </div>

      <div style={{position: 'absolute', left: 520, top: 280, width: 740, ...popStyle(card, 54, 0.9)}}>
        <Card style={{padding: '24px 28px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: '50%',
                background: C.yellow,
                border: `4px solid ${C.ink}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Bell size={50} ring={ring} />
            </div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 23, fontWeight: 760, color: C.muted}}>Notifikasi baru</div>
              <div style={{fontSize: 31, fontWeight: 860}}>PR-2026-001 · Pembelian</div>
            </div>
            <Pill bg={C.mint} style={{fontSize: 21, padding: '5px 12px'}}>
              <CheckCircle size={24} /> Disetujui
            </Pill>
          </div>
          <div style={{marginTop: 18, fontSize: 27, fontWeight: 720, color: C.muted}}>
            Monitor 27 inci · 1 unit
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 78,
              fontWeight: 900,
              letterSpacing: '-0.045em',
              color: C.blue,
              lineHeight: 1.02,
            }}
          >
            Rp12.000.000
          </div>
          <div
            style={{
              marginTop: 14,
              padding: '12px 16px',
              borderRadius: 16,
              background: C.base,
              fontSize: 22,
              fontWeight: 680,
              color: C.muted,
            }}
          >
            Disetujui Supervisor, Manajer, dan Direktur. Finance cukup membaca.
          </div>
        </Card>
      </div>

      <div style={{position: 'absolute', left: 1310, top: 250, width: 500}}>
        <Card bg={C.white} style={{padding: '24px 22px'}}>
          <div style={{fontSize: 28, fontWeight: 850, marginBottom: 16}}>Yang ikut terkirim</div>
          {rows.map(([label, value, bg, delay]) => {
            const p = enter(frame, fps, delay, 12, 160);
            return (
              <div
                key={label}
                style={{
                  ...popStyle(p, 24, 0.92),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  background: C.base,
                  borderRadius: 18,
                  padding: '13px 14px',
                  marginBottom: 12,
                  border: `2px solid ${C.line}`,
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    background: bg,
                    border: `3px solid ${C.ink}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Envelope width={38} />
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 21, color: C.muted, fontWeight: 700}}>{label}</div>
                  <div style={{fontSize: 28, fontWeight: 850}}>{value}</div>
                </div>
                <CheckCircle size={36} />
              </div>
            );
          })}
          <div style={{marginTop: 8, ...popStyle(noApprove, 20, 0.9)}}>
            <Pill bg={C.mint} style={{fontSize: 23, padding: '10px 16px', width: '100%', justifyContent: 'center', boxSizing: 'border-box'}}>
              <Star size={24} color={C.green} /> Tanpa perlu menyetujui lagi
            </Pill>
          </div>
        </Card>
      </div>

      <Star size={46} color={C.orange} style={{position: 'absolute', left: 1220, top: 240, transform: `rotate(${t * 20}deg)`}} />
      <Star size={34} color={C.green} style={{position: 'absolute', left: 480, top: 300, transform: `rotate(${-t * 18}deg)`}} />
    </SceneShell>
  );
};

export const SceneDesign = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const win = enter(frame, fps, 0.25, 14, 100);
  const kuriIn = enter(frame, fps, 0.6, 12, 110);
  const sliderP = clamp((t - 3.8) / 1.0);
  const slider = 0.38 + sliderP * 0.24;
  const published = enter(frame, fps, 10.85, 10, 190);
  const steps: [string, string, string, string, number, Person][] = [
    ['Supervisor', 'Andi Wijaya', '24 jam', C.sky, 0.9, 'andi'],
    ['Manajer', 'Sari Lestari', '48 jam', C.mint, 1.9, 'sari'],
    ['Direktur', 'Hendra Kusuma', '72 jam', C.peach, 2.9, 'hendra'],
  ];
  const required = ['Nama barang', 'Total', 'Alasan', 'Lampiran'];
  return (
    <SceneShell index={7} from="#eef7ff" to="#e6f0ff">
      <div style={{position: 'absolute', left: 110, top: 112}}>
        <Pill bg={C.white}>Admin</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>Atur aturan tanpa kode.</H2>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 80,
          top: 52,
          width: 270,
          ...popStyle(kuriIn, 42, 0.85),
          transform: `rotate(${Math.sin(t * 2.1) * 4 + 4}deg)`,
        }}
      >
        <Kuri width={260} blink={Math.floor(t * 1.5) % 5 === 4} />
      </div>

      <div style={{position: 'absolute', left: 110, top: 250, width: 1700, ...popStyle(win, 50, 0.97)}}>
        <Card style={{padding: 0, overflow: 'hidden', borderRadius: 30}}>
          <div
            style={{
              height: 68,
              background: C.sky,
              borderBottom: `4px solid ${C.ink}`,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '0 28px',
            }}
          >
            <span style={{width: 19, height: 19, borderRadius: 99, background: C.red, border: `2px solid ${C.ink}`}} />
            <span style={{width: 19, height: 19, borderRadius: 99, background: C.yellow, border: `2px solid ${C.ink}`}} />
            <span style={{width: 19, height: 19, borderRadius: 99, background: C.green, border: `2px solid ${C.ink}`}} />
            <strong style={{marginLeft: 12, fontSize: 26, fontWeight: 820}}>Desain alur · Pembelian</strong>
            <Pill bg={C.cream} style={{marginLeft: 'auto', fontSize: 20, padding: '4px 12px'}}>
              Draf v2
            </Pill>
          </div>

          <div style={{display: 'flex', gap: 32, padding: '26px 34px', height: 588, boxSizing: 'border-box'}}>
            <div style={{width: 640}}>
              <div style={{fontSize: 23, fontWeight: 820, color: C.muted, marginBottom: 10}}>
                Tahap persetujuan
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
                {steps.map(([role, name, hours, tone, delay, who]) => {
                  const p = enter(frame, fps, delay, 12, 160);
                  const active = p > 0.5 && (delay < 3.4);
                  return (
                    <div
                      key={role}
                      style={{
                        ...popStyle(p, 18, 0.95),
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        background: active ? '#f5faff' : C.white,
                        border: `3px solid ${active ? C.blue : C.line}`,
                        borderRadius: 18,
                        padding: '10px 14px',
                        boxShadow: active ? '0 0 0 5px rgba(68,129,223,0.12)' : 'none',
                      }}
                    >
                      <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
                        <span style={{width: 6, height: 6, borderRadius: 99, background: C.muted, opacity: 0.6}} />
                        <span style={{width: 6, height: 6, borderRadius: 99, background: C.muted, opacity: 0.6}} />
                        <span style={{width: 6, height: 6, borderRadius: 99, background: C.muted, opacity: 0.6}} />
                      </div>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: tone,
                          border: `3px solid ${C.ink}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 20,
                          fontWeight: 900,
                        }}
                      >
                        {steps.findIndex((s) => s[0] === role) + 1}
                      </div>
                      <Avatar who={who} size={48} />
                      <div style={{flex: 1}}>
                        <div style={{fontSize: 24, fontWeight: 820, lineHeight: 1.05}}>{role}</div>
                        <div style={{fontSize: 19, color: C.muted, fontWeight: 650}}>{name}</div>
                      </div>
                      <Pill bg={C.cream} style={{fontSize: 19, padding: '4px 10px'}}>
                        <Clock size={20} /> {hours}
                      </Pill>
                      <div style={{fontSize: 24, fontWeight: 900, color: C.muted}}>⋮⋮</div>
                    </div>
                  );
                })}
              </div>
              <div style={{fontSize: 23, fontWeight: 820, color: C.muted, marginTop: 18, marginBottom: 10}}>
                Kolom wajib
              </div>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
                {required.map((label, i) => {
                  const p = enter(frame, fps, 3.5 + i * 0.22, 12, 160);
                  return (
                    <Pill
                      key={label}
                      bg={C.white}
                      style={{fontSize: 20, padding: '7px 12px', ...fillStyle(p, 0.9)}}
                    >
                      <CheckCircle size={22} /> {label}
                    </Pill>
                  );
                })}
              </div>
            </div>

            <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 16}}>
              <div
                style={{
                  background: C.base,
                  border: `3px solid ${C.line}`,
                  borderRadius: 22,
                  padding: '16px 20px',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div>
                    <div style={{fontSize: 21, fontWeight: 730, color: C.muted}}>Direktur wajib di atas</div>
                    <div style={{fontSize: 46, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.1}}>
                      Rp10.000.000
                    </div>
                  </div>
                  <div
                    style={{
                      width: 92,
                      height: 46,
                      borderRadius: 99,
                      background: C.blue,
                      border: `3px solid ${C.ink}`,
                      position: 'relative',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        right: 5,
                        top: 5,
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: '#fff',
                        border: `3px solid ${C.ink}`,
                      }}
                    />
                  </div>
                </div>
                <div style={{position: 'relative', height: 16, marginTop: 14}}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 4, height: 8, borderRadius: 99, background: C.paleBlue}} />
                  <div style={{position: 'absolute', left: 0, width: `${slider * 100}%`, top: 4, height: 8, borderRadius: 99, background: C.blue}} />
                  <div
                    style={{
                      position: 'absolute',
                      left: `${slider * 100}%`,
                      top: -3,
                      width: 26,
                      height: 26,
                      marginLeft: -13,
                      borderRadius: '50%',
                      background: '#fff',
                      border: `4px solid ${C.ink}`,
                    }}
                  />
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 17, color: C.muted, fontWeight: 650, marginTop: 4}}>
                  <span>Rp5 juta</span>
                  <span>Rp25 juta</span>
                </div>
              </div>

              <div
                style={{
                  background: C.white,
                  border: `3px solid ${C.line}`,
                  borderRadius: 22,
                  padding: '14px 20px',
                  flex: 1,
                }}
              >
                <div style={{fontSize: 21, fontWeight: 780, color: C.muted}}>Pratinjau aturan</div>
                <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 10}}>
                  {['Supervisor', 'Manajer', 'Direktur'].map((label, i) => (
                    <div key={label} style={{display: 'flex', alignItems: 'center', gap: 8}}>
                      <div
                        style={{
                          background: [C.sky, C.mint, C.peach][i],
                          border: `2.5px solid ${C.ink}`,
                          borderRadius: 12,
                          padding: '6px 10px',
                          fontSize: 20,
                          fontWeight: 780,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {label}
                      </div>
                      {i < 2 && <span style={{fontSize: 24, fontWeight: 900}}>→</span>}
                    </div>
                  ))}
                </div>
                <div style={{marginTop: 12, fontSize: 21, fontWeight: 700, color: C.muted}}>
                  Contoh: pembelian <b style={{color: C.ink}}>Rp12.000.000</b> → 3 tahap.
                </div>
                <div style={{marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10}}>
                  {[
                    ['Rp8.000.000', 'Supervisor → Manajer', '2 tahap', C.sky],
                    ['Rp12.000.000', 'Supervisor → Manajer → Direktur', '3 tahap', C.peach],
                  ].map(([amount, flow, count, tone]) => (
                    <div
                      key={amount}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 14px',
                        borderRadius: 14,
                        background: C.base,
                        border: `2px solid ${C.line}`,
                      }}
                    >
                      <b style={{fontSize: 21}}>{amount}</b>
                      <span style={{fontSize: 20, color: C.muted, fontWeight: 650, flex: 1}}>{flow}</span>
                      <Pill bg={tone} style={{fontSize: 19, padding: '4px 10px'}}>
                        {count}
                      </Pill>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                <div
                  style={{
                    padding: '15px 26px',
                    borderRadius: 18,
                    background: published > 0.5 ? C.mintDark : C.blue,
                    border: `3px solid ${C.ink}`,
                    color: '#fff',
                    fontSize: 27,
                    fontWeight: 830,
                    boxShadow: '5px 6px 0 rgba(23,54,77,0.18)',
                    transform: `scale(${1 - (t > 10.35 && t < 10.85 ? 0.06 : 0) + (published > 0 ? Math.sin(clamp((t - 10.85) / 0.45) * Math.PI) * 0.06 : 0)})`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  {published > 0.5 ? 'Versi 2 diterbitkan' : 'Terbitkan versi baru'}
                  {published > 0.5 && <CheckCircle size={28} color="#fff" bg="rgba(255,255,255,0.2)" />}
                </div>
                <Star size={36} color={C.orange} style={{opacity: clamp(published), transform: `rotate(${published * 120}deg) scale(${published})`}} />
                <div style={{fontSize: 20, fontWeight: 680, color: C.muted}}>
                  Berlaku untuk pengajuan baru
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </SceneShell>
  );
};

export const SceneReport = () => {
  const {frame, fps, t} = useScene();
  const head = enter(frame, fps, 0.1, 13, 110);
  const win = enter(frame, fps, 0.2, 14, 100);
  const kuriIn = enter(frame, fps, 0.5, 12, 110);
  const stats: [string, string, string, number][] = [
    ['Total pengajuan', '24', C.sky, 0.55],
    ['Rata-rata waktu', '29 jam', C.mint, 1.0],
    ['Tepat waktu', '92%', C.peach, 1.45],
  ];
  const bars: [string, number, string, number][] = [
    ['Supervisor', 6, C.green, 1.7],
    ['Manajer', 9, C.accent, 2.0],
    ['Direktur', 14, C.orange, 2.3],
  ];
  const click1 = enter(frame, fps, 4.35, 10, 200);
  const click2 = enter(frame, fps, 4.95, 10, 200);
  return (
    <SceneShell index={8} from="#fff8ef" to="#e7f3ff">
      <div style={{position: 'absolute', left: 110, top: 112}}>
        <Pill bg={C.white}>Ringkasan</Pill>
        <H2 style={{marginTop: 14, ...popStyle(head, 26)}}>Pantau waktu tiap tahap.</H2>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 80,
          top: 54,
          width: 255,
          ...popStyle(kuriIn, 40, 0.85),
          transform: `rotate(${Math.sin(t * 2.2) * 4 - 3}deg)`,
        }}
      >
        <Kuri width={245} />
      </div>

      <div style={{position: 'absolute', left: 110, top: 250, width: 1700, ...popStyle(win, 50, 0.97)}}>
        <Card style={{padding: 0, overflow: 'hidden', borderRadius: 30}}>
          <div
            style={{
              height: 68,
              background: C.sky,
              borderBottom: `4px solid ${C.ink}`,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '0 28px',
            }}
          >
            <span style={{width: 19, height: 19, borderRadius: 99, background: C.red, border: `2px solid ${C.ink}`}} />
            <span style={{width: 19, height: 19, borderRadius: 99, background: C.yellow, border: `2px solid ${C.ink}`}} />
            <span style={{width: 19, height: 19, borderRadius: 99, background: C.green, border: `2px solid ${C.ink}`}} />
            <strong style={{marginLeft: 12, fontSize: 26, fontWeight: 820}}>Ringkasan · KARM Indonesia</strong>
            <Pill bg={C.cream} style={{marginLeft: 'auto', fontSize: 20, padding: '4px 12px'}}>
              30 hari
            </Pill>
          </div>

          <div style={{padding: '26px 34px', height: 588, boxSizing: 'border-box'}}>
            <div style={{display: 'flex', gap: 20}}>
              {stats.map(([label, value, bg, delay]) => {
                const p = enter(frame, fps, delay, 12, 150);
                return (
                  <div
                    key={label}
                    style={{
                      ...popStyle(p, 26, 0.93),
                      flex: 1,
                      background: C.base,
                      border: `3px solid ${C.line}`,
                      borderRadius: 22,
                      padding: '16px 22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{fontSize: 22, fontWeight: 720, color: C.muted}}>{label}</div>
                      <div style={{fontSize: 52, fontWeight: 900, letterSpacing: '-0.04em'}}>{value}</div>
                    </div>
                    <div style={{width: 66, height: 66, borderRadius: 20, background: bg, border: `3px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <Envelope width={42} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{display: 'flex', gap: 24, marginTop: 24, height: 380}}>
              <div
                style={{
                  flex: 1.6,
                  background: C.white,
                  border: `3px solid ${C.line}`,
                  borderRadius: 22,
                  padding: '18px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{fontSize: 25, fontWeight: 830}}>Rata-rata waktu per tahap</div>
                <div style={{fontSize: 19, color: C.muted, fontWeight: 650}}>Dalam jam, dihitung dari pengajuan aktif dan selesai</div>
                <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', flex: 1, marginTop: 10, padding: '0 30px'}}>
                  {bars.map(([label, hours, bg, delay]) => {
                    const p = enter(frame, fps, delay, 13, 120);
                    const h = 24 + (hours / 16) * 190 * p;
                    return (
                      <div key={label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 170}}>
                        <div style={{fontSize: 26, fontWeight: 850, marginBottom: 6, opacity: clamp(p)}}>{hours} jam</div>
                        <div
                          style={{
                            width: 110,
                            height: h,
                            borderRadius: '18px 18px 8px 8px',
                            background: bg,
                            border: `3px solid ${C.ink}`,
                            borderBottom: 'none',
                            boxSizing: 'border-box',
                          }}
                        />
                        <div style={{fontSize: 23, fontWeight: 760, marginTop: 10}}>{label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  background: C.base,
                  border: `3px solid ${C.line}`,
                  borderRadius: 22,
                  padding: '18px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  justifyContent: 'center',
                }}
              >
                <div style={{fontSize: 24, fontWeight: 830}}>Siap diunduh</div>
                <div
                  style={{
                    background: C.mintDark,
                    color: '#fff',
                    border: `3px solid ${C.ink}`,
                    borderRadius: 18,
                    padding: '16px 18px',
                    fontSize: 28,
                    fontWeight: 830,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    boxShadow: '5px 6px 0 rgba(23,54,77,0.16)',
                    transform: `scale(${1 - (t > 4.35 && t < 4.85 ? 0.06 : 0) + (click1 > 0 ? Math.sin(clamp((t - 4.35) / 0.45) * Math.PI) * 0.05 : 0)})`,
                  }}
                >
                  <span style={{fontSize: 30}}>↓</span> Unduh Excel
                </div>
                <div
                  style={{
                    background: C.white,
                    color: C.ink,
                    border: `3px solid ${C.ink}`,
                    borderRadius: 18,
                    padding: '16px 18px',
                    fontSize: 28,
                    fontWeight: 830,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    boxShadow: '5px 6px 0 rgba(23,54,77,0.12)',
                    transform: `scale(${1 - (t > 4.95 && t < 5.4 ? 0.06 : 0) + (click2 > 0 ? Math.sin(clamp((t - 4.95) / 0.45) * Math.PI) * 0.05 : 0)})`,
                  }}
                >
                  <span style={{fontSize: 28}}>▣</span> Cetak / PDF
                </div>
                <div style={{fontSize: 20, fontWeight: 680, color: C.muted, lineHeight: 1.3}}>
                  Excel siap diedit. PDF A4 mendatar siap dicetak.
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </SceneShell>
  );
};

export const SceneOutro = () => {
  const {frame, fps, t} = useScene();
  const logo = enter(frame, fps, 0.15, 12, 120);
  const tagline = enter(frame, fps, 0.55, 13, 130);
  const kuri = enter(frame, fps, 0.75, 11, 110);
  const cta = enter(frame, fps, 4.0, 11, 170);
  const bubble = enter(frame, fps, 4.6, 11, 170);
  const pieces = [
    [180, 110, 44, C.orange, 34],
    [330, 860, 36, C.green, 46],
    [1600, 120, 42, C.blue, 38],
    [1720, 800, 38, C.peach, 50],
    [1480, 300, 30, C.accent, 36],
    [470, 300, 32, C.red, 40],
  ] as const;
  return (
    <SceneShell index={9} from="#e7f3ff" to="#ffe5d4" logo={false}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 118,
          display: 'flex',
          justifyContent: 'center',
          ...popStyle(logo, 40, 0.85),
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <LogoBig />
          <span style={{fontSize: 178, fontWeight: 900, letterSpacing: '-0.065em', lineHeight: 0.9}}>Alur</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 350,
          textAlign: 'center',
          fontSize: 64,
          fontWeight: 850,
          letterSpacing: '-0.045em',
          ...popStyle(tagline, 26),
        }}
      >
        Lacak tiap pengajuan.
      </div>

      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 500,
          width: 430,
          marginLeft: -215,
          ...popStyle(kuri, 70, 0.8),
          transform: `translateY(${(1 - kuri) * 70 + Math.sin(t * 2.3) * 10}px) rotate(${Math.sin(t * 1.9) * 3 - 3}deg)`,
        }}
      >
        <Kuri width={430} blink={Math.floor(t * 1.5) % 5 === 4} />
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 788, display: 'flex', justifyContent: 'center'}}>
        <div style={{...popStyle(cta, 26, 0.85)}}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 16,
              background: C.ink,
              color: '#fff',
              borderRadius: 999,
              padding: '18px 36px',
              fontSize: 38,
              fontWeight: 820,
              border: `4px solid ${C.ink}`,
              boxShadow: '6px 8px 0 rgba(23,54,77,0.18)',
            }}
          >
            Coba dashboard demo <span style={{color: C.orange, fontSize: 42}}>→</span>
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 890,
          textAlign: 'center',
          fontSize: 26,
          fontWeight: 680,
          color: C.muted,
          ...popStyle(cta, 14),
        }}
      >
        alur-workflow.vercel.app/dashboard
      </div>

      <div style={{position: 'absolute', left: 1170, top: 520, ...popStyle(bubble, 20, 0.85)}}>
        <div
          style={{
            background: '#fff',
            border: `4px solid ${C.ink}`,
            borderRadius: '28px 28px 28px 6px',
            padding: '14px 22px',
            fontSize: 27,
            fontWeight: 760,
            boxShadow: '7px 8px 0 rgba(23,54,77,0.1)',
          }}
        >
          Yuk, coba sekarang!
        </div>
      </div>

      {pieces.map(([x, top, size, color, speed], i) => {
        const y = ((top + t * speed) % 1080) - 60;
        return (
          <Star
            key={i}
            size={size}
            color={color}
            style={{
              position: 'absolute',
              left: x + Math.sin(t * 1.2 + i) * 22,
              top: y,
              transform: `rotate(${t * 40 + i * 30}deg)`,
              opacity: 0.85,
            }}
          />
        );
      })}
    </SceneShell>
  );
};

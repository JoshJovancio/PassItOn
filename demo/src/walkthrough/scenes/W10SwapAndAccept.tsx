// W10: row-embed — Adapted from demos/ui-entrance/row-embed/RowEmbed.tsx
// Part A (f0..f108): Real PassItOn Exchange Request Modal (listing-modal-card-clean.png) with
//   "Warm LED study desk lamp" selected -> cursor clicks "Send request" -> whip-pan exit.
// Part B (f108..f265): Real /dashboard/transactions (tx-incoming.png) with RowEmbed physics —
//   real RequestRow crops drop into dashed empty slots with rotateX, vertical motion blur,
//   contact shadow, and 2px cobalt/marigold touchdown seam -> cursor clicks "Accept" on
//   "Minimalist oak bedside table" -> status flips to Accepted + Transaction Room toast.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { PageCam2D, type CamKey2D } from '../../lib/PageCam2D';
import { EASE, Grain, SpeedBlur, Vignette, mix, ramp, softShadow, velocity } from '../../lib/Polish';
import { Stage, alpha, springAt } from '../../lib/Look';
import { FONT_SANS, PASSITON, PASSITON_LIGHT_LOOK } from '../../brand';
import wLayout from '../../walkthrough-layout.json';
import { WalkthroughCaption } from '../WalkthroughCaption';

export const W10_DURATION = 265; // 8.83s @30fps

const L = PASSITON_LIGHT_LOOK;
const ACC = PASSITON.primary;
const GOLD = PASSITON.accentYellow;
const clampOpt = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Part A (Modal) geometry & timing
const MODAL = wLayout.exchangeModal; // { x: 710, y: 308, w: 500, h: 465, sendBtn: { x: 1056, y: 699, w: 125, h: 44 } }
const MODAL_SCALE = 1.4;
const SEND_CLICK = 72;
const WHIP_START = 98;
const WHIP_END = 110;

// Part B (Transactions RowEmbed) geometry & timing
const TX_H = wLayout.transactions.incoming.pageH; // 1080
const TX_ROWS = wLayout.transactions.incoming.rows;
const ACCEPT_BTN = wLayout.transactions.incoming.acceptBtn; // { x: 1355, y: 525, w: 71, h: 36 }
const TX_SRC = staticFile('textures/walkthrough/tx-incoming.png');

const ROW_CUES = [118, 134];
const ROW_FLY = 13;
const FLY_EASE = Easing.bezier(0.5, 0, 0.8, 0.75);
const ACCEPT_CLICK = 196;

const TX_CAM: CamKey2D[] = [
  { frame: WHIP_START, cx: 1090, cy: 495, zoom: 1.26 },
  { frame: WHIP_START + 48, cx: 1090, cy: 512, zoom: 1.40 },
  { frame: WHIP_START + 105, cx: 1120, cy: 522, zoom: 1.44 },
  { frame: WHIP_START + 155, cx: 1090, cy: 508, zoom: 1.36 },
];

const PAGE_CAM_EASE = Easing.bezier(0.33, 0, 0.15, 1);
const evalTxCam = (f: number) => {
  let a = TX_CAM[0];
  let b = TX_CAM[TX_CAM.length - 1];
  for (let i = 0; i < TX_CAM.length - 1; i++) {
    if (f >= TX_CAM[i].frame && f <= TX_CAM[i + 1].frame) {
      a = TX_CAM[i];
      b = TX_CAM[i + 1];
      break;
    }
  }
  const t =
    a.frame === b.frame
      ? 1
      : interpolate(f, [a.frame, b.frame], [0, 1], { ...clampOpt, easing: PAGE_CAM_EASE });
  return {
    cx: mix(a.cx, b.cx, t),
    cy: mix(a.cy, b.cy, t),
    zoom: mix(a.zoom, b.zoom, t),
  };
};

const airOf = (frame: number, cue: number) =>
  1 - interpolate(frame, [cue, cue + ROW_FLY], [0, 1], { ...clampOpt, easing: FLY_EASE });

const PointerCursor: React.FC<{ press: number }> = ({ press }) => (
  <svg
    viewBox="0 0 24 24"
    width={44}
    height={44}
    style={{
      position: 'absolute',
      left: -3,
      top: -2,
      overflow: 'visible',
      filter: 'drop-shadow(0 2px 3px rgba(25,36,78,0.38)) drop-shadow(0 10px 16px rgba(25,36,78,0.28))',
      transform: `scale(${(1 - 0.16 * press).toFixed(3)})`,
      transformOrigin: '3px 2px',
    }}
  >
    <path
      d="M4.5 2.5 L4.5 19.2 L8.9 15 L11.9 21.6 L14.9 20.3 L11.9 13.8 L18.2 13.4 Z"
      fill="#19244e"
      stroke="#ffffff"
      strokeWidth={1.7}
      strokeLinejoin="round"
    />
  </svg>
);

export const W10SwapAndAccept: React.FC = () => {
  const frame = useCurrentFrame();

  // Horizontal whip-pan transition between Part A (Modal) and Part B (Transactions)
  const whipAt = (f: number) =>
    interpolate(f, [WHIP_START, WHIP_END], [0, 1], { ...clampOpt, easing: Easing.bezier(0.7, 0, 0.25, 1) });
  const whip = whipAt(frame);
  const whipVx = velocity((f) => whipAt(f) * 1920, frame);

  // ---------------- PART A: Exchange Modal ----------------
  const modalPop = springAt(frame, 2, { damping: 15, stiffness: 180 });
  const offerHighlight = interpolate(frame, [20, 30, 52, 62], [0, 1, 1, 0], clampOpt);
  const sendBtnRelX = MODAL.sendBtn.x - MODAL.x + MODAL.sendBtn.w * 0.5;
  const sendBtnRelY = MODAL.sendBtn.y - MODAL.y + MODAL.sendBtn.h * 0.5;

  // Screen coordinates of modal card centered at (960, 495)
  const modalCenterX = 960;
  const modalCenterY = 486;
  const sendBtnScrX = modalCenterX + (sendBtnRelX - MODAL.w / 2) * MODAL_SCALE;
  const sendBtnScrY = modalCenterY + (sendBtnRelY - MODAL.h / 2) * MODAL_SCALE;

  const curAU = ramp(frame, 44, 24, EASE.swift);
  const curAX = mix(1420, sendBtnScrX, curAU);
  const curAY = mix(760, sendBtnScrY, curAU) - Math.sin(Math.PI * curAU) * 44;
  const curAVis = ramp(frame, 42, 6, EASE.out);
  const pfA = frame - SEND_CLICK;
  const pressA = pfA > -2 && pfA < 8 ? (pfA < 1 ? ramp(pfA, -2, 3, EASE.swift) : 1 - ramp(pfA, 1, 6, EASE.overshoot)) : 0;
  const ripA = pfA >= 0 && pfA < 18 ? pfA / 18 : -1;
  const sentPop = frame < SEND_CLICK + 2 ? 0 : springAt(frame, SEND_CLICK + 2, { damping: 14, stiffness: 220 });

  // ---------------- PART B: Incoming Transactions + RowEmbed ----------------
  const txCamNow = evalTxCam(frame);
  const camBZoom = txCamNow.zoom;
  const camBCx = txCamNow.cx;
  const camBCy = txCamNow.cy;

  const acceptWorldX = ACCEPT_BTN.x + ACCEPT_BTN.w * 0.5;
  const acceptWorldY = ACCEPT_BTN.y + ACCEPT_BTN.h * 0.5;
  const acceptScrX = 960 + (acceptWorldX - camBCx) * camBZoom;
  const acceptScrY = 540 + (acceptWorldY - camBCy) * camBZoom;

  const curBU = ramp(frame, 162, 28, EASE.swift);
  const curBX = mix(1560, acceptScrX, curBU);
  const curBY = mix(790, acceptScrY, curBU) - Math.sin(Math.PI * curBU) * 54;
  const curBVis = ramp(frame, 158, 8, EASE.out);
  const pfB = frame - ACCEPT_CLICK;
  const pressB = pfB > -2 && pfB < 8 ? (pfB < 1 ? ramp(pfB, -2, 3, EASE.swift) : 1 - ramp(pfB, 1, 6, EASE.overshoot)) : 0;
  const ripB = pfB >= 0 && pfB < 18 ? pfB / 18 : -1;
  const acceptedPop = frame < ACCEPT_CLICK + 2 ? 0 : springAt(frame, ACCEPT_CLICK + 2, { damping: 14, stiffness: 210 });

  return (
    <AbsoluteFill style={{ backgroundColor: PASSITON.paper, overflow: 'hidden' }}>
      <SpeedBlur vx={whipVx} amount={0.18} max={24}>
        {/* PART A: Exchange Request Modal */}
        {whip < 0.99 ? (
          <AbsoluteFill
            style={{
              transform: `translateX(${(-whip * 1920).toFixed(1)}px)`,
            }}
          >
            <Stage look={L} keyLight={{ x: 0.5, y: 0.15 }} fill={{ x: 0.2, y: 0.9 }} />
            {/* Blurred real listing page behind modal */}
            <Img
              src={staticFile('textures/walkthrough/listing-modal-clean.png')}
              style={{
                position: 'absolute',
                inset: 0,
                width: 1920,
                height: 1080,
                objectFit: 'cover',
                filter: 'blur(7px) brightness(0.76)',
                transform: 'scale(1.03)',
              }}
            />

            {/* Crisp white-framed real Exchange Modal card */}
            <div
              style={{
                position: 'absolute',
                left: modalCenterX - (MODAL.w * MODAL_SCALE) / 2,
                top: modalCenterY - (MODAL.h * MODAL_SCALE) / 2,
                width: MODAL.w * MODAL_SCALE,
                height: MODAL.h * MODAL_SCALE,
                borderRadius: 28,
                overflow: 'hidden',
                background: PASSITON.paper,
                border: `2px solid ${PASSITON.line}`,
                boxShadow: '0 44px 110px rgba(10, 18, 48, 0.45), 0 12px 32px rgba(10, 18, 48, 0.22)',
                transform: `translateY(${((1 - modalPop) * 34).toFixed(1)}px) scale(${(0.94 + 0.06 * modalPop).toFixed(4)})`,
                opacity: Math.min(1, modalPop * 1.6),
              }}
            >
              <Img
                src={staticFile('textures/walkthrough/listing-modal-card-clean.png')}
                style={{ width: '100%', height: '100%', display: 'block' }}
              />

              {/* Marigold highlight around selected offered item dropdown ("Warm LED study desk lamp") */}
              {offerHighlight > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 24 * MODAL_SCALE,
                    top: 186 * MODAL_SCALE,
                    width: 452 * MODAL_SCALE,
                    height: 50 * MODAL_SCALE,
                    borderRadius: 16,
                    border: `3px solid ${GOLD}`,
                    boxShadow: `0 0 22px ${alpha(GOLD, 0.45 * offerHighlight)}`,
                    opacity: offerHighlight,
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              {/* Post-click confirmation pill over Send request button */}
              {sentPop > 0.02 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: (MODAL.sendBtn.x - MODAL.x - 22) * MODAL_SCALE,
                    top: (MODAL.sendBtn.y - MODAL.y) * MODAL_SCALE,
                    width: (MODAL.sendBtn.w + 22) * MODAL_SCALE,
                    height: MODAL.sendBtn.h * MODAL_SCALE,
                    borderRadius: 999,
                    background: '#0f766e',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    fontFamily: FONT_SANS,
                    fontSize: 22,
                    fontWeight: 700,
                    boxShadow: softShadow(12, { color: PASSITON.ink }),
                    transform: `scale(${(0.88 + 0.12 * sentPop).toFixed(3)})`,
                    opacity: Math.min(1, sentPop * 1.6),
                  }}
                >
                  <span>✓</span>
                  <span>Request sent!</span>
                </div>
              ) : null}
            </div>

            {/* Part A ripple + cursor */}
            {ripA >= 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: curAX - 42,
                  top: curAY - 42,
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  border: `3.5px solid ${alpha(GOLD, (1 - ripA) * 0.95)}`,
                  background: alpha(GOLD, (1 - ripA) * 0.16),
                  transform: `scale(${(0.32 + EASE.out(ripA) * 1.3).toFixed(3)})`,
                  pointerEvents: 'none',
                }}
              />
            )}
            {curAVis > 0.01 ? (
              <div style={{ position: 'absolute', left: curAX, top: curAY, opacity: curAVis, pointerEvents: 'none' }}>
                <PointerCursor press={pressA} />
              </div>
            ) : null}
          </AbsoluteFill>
        ) : null}

        {/* PART B: /dashboard/transactions with authentic RowEmbed drops + Accept click */}
        {whip > 0.01 ? (
          <AbsoluteFill
            style={{
              transform: `translateX(${((1 - whip) * 1920).toFixed(1)}px)`,
            }}
          >
            <PageCam2D src="textures/walkthrough/tx-incoming.png" pageH={TX_H} keys={TX_CAM} bg={PASSITON.paper}>
              {TX_ROWS.map((r, i) => {
                const cue = ROW_CUES[i] ?? 120 + i * 16;
                const land = cue + ROW_FLY;
                const patchOpacity = interpolate(frame, [land, land + 2], [1, 0], clampOpt);
                const slotHint = interpolate(frame, [cue - 6, cue + 4], [0.5, 1], clampOpt);

                let flyer: React.ReactNode = null;
                let contact: React.ReactNode = null;
                if (frame >= cue && frame < land + 4) {
                  const air = airOf(frame, cue);
                  const p = 1 - air;
                  const appear = interpolate(frame, [cue, cue + 3], [0, 1], clampOpt);
                  const scale =
                    frame < land
                      ? 1.05 - 0.055 * p
                      : interpolate(frame, [land, land + 4], [0.995, 1], { ...clampOpt, easing: Easing.out(Easing.quad) });
                  const vy = 120 * (airOf(frame - 0.5, cue) - airOf(frame + 0.5, cue));
                  const mb = frame < land ? Math.min(3.2, vy * 0.22) : 0;

                  flyer = (
                    <div
                      key={`fly-${i}`}
                      style={{
                        position: 'absolute',
                        left: r.x,
                        top: r.y,
                        width: r.w,
                        height: r.h,
                        opacity: appear,
                        zIndex: 3,
                        pointerEvents: 'none',
                        transform: `perspective(900px) translateY(${(-120 * air).toFixed(2)}px) rotateX(${(16 * air).toFixed(3)}deg) scale(${scale.toFixed(4)})`,
                        filter: mb > 0.25 ? `url(#w10-mb-${i})` : undefined,
                      }}
                    >
                      {mb > 0.25 ? (
                        <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                          <filter id={`w10-mb-${i}`} x="-5%" y="-30%" width="110%" height="160%">
                            <feGaussianBlur stdDeviation={`0 ${mb.toFixed(2)}`} />
                          </filter>
                        </svg>
                      ) : null}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 12,
                          overflow: 'hidden',
                          backgroundColor: PASSITON.paper,
                          boxShadow:
                            `inset 0 1px 0 rgba(255,255,255,${(0.9 * air).toFixed(3)}), ` +
                            `0 0 0 1px rgba(25,36,78,${(0.10 * air).toFixed(3)}), ` +
                            `0 ${(30 * air).toFixed(1)}px ${(56 * air).toFixed(1)}px -${(8 * air).toFixed(1)}px rgba(25,36,78,${(0.24 * air).toFixed(3)}), ` +
                            `0 ${(6 * air).toFixed(1)}px ${(14 * air).toFixed(1)}px rgba(25,36,78,${(0.1 * air).toFixed(3)})`,
                        }}
                      >
                        <Img
                          src={TX_SRC}
                          style={{
                            position: 'absolute',
                            left: -r.x,
                            top: -r.y,
                            width: 1920,
                            height: TX_H,
                            display: 'block',
                          }}
                        />
                      </div>
                    </div>
                  );

                  const near = interpolate(air, [0, 0.5], [1, 0], clampOpt);
                  const contactOp = frame < land ? near * 0.5 : interpolate(frame, [land, land + 3], [0.5, 0], clampOpt);
                  contact = (
                    <div
                      key={`contact-${i}`}
                      style={{
                        position: 'absolute',
                        left: r.x + 10,
                        top: r.y + 6,
                        width: r.w - 20,
                        height: r.h - 6,
                        borderRadius: 12,
                        boxShadow: `0 ${(2 + 6 * air).toFixed(1)}px ${(6 + 18 * air).toFixed(1)}px rgba(25,36,78,${(0.22 * contactOp).toFixed(3)})`,
                        zIndex: 2,
                        pointerEvents: 'none',
                      }}
                    />
                  );
                }

                // Touchdown 2px cobalt/marigold accent seam expanding from center
                let seam: React.ReactNode = null;
                if (frame >= land && frame < land + 9) {
                  const spread = interpolate(frame, [land, land + 5], [0, 1], { ...clampOpt, easing: Easing.out(Easing.cubic) });
                  const seamOpacity = interpolate(frame, [land, land + 2, land + 9], [1, 1, 0], clampOpt);
                  const seamW = r.w * spread;
                  seam = (
                    <div
                      key={`seam-${i}`}
                      style={{
                        position: 'absolute',
                        left: r.x + (r.w - seamW) / 2,
                        top: r.y + r.h - 2,
                        width: seamW,
                        height: 2.5,
                        borderRadius: 2,
                        background: `linear-gradient(90deg, rgba(37,60,150,0) 0%, ${ACC} 25%, ${GOLD} 50%, ${ACC} 75%, rgba(37,60,150,0) 100%)`,
                        boxShadow: `0 0 8px ${alpha(ACC, 0.45)}`,
                        opacity: seamOpacity,
                        zIndex: 4,
                        pointerEvents: 'none',
                      }}
                    />
                  );
                }

                return (
                  <React.Fragment key={r.index}>
                    {patchOpacity > 0 ? (
                      <div
                        style={{
                          position: 'absolute',
                          left: r.x - 4,
                          top: r.y - 2,
                          width: r.w + 8,
                          height: r.h + 4,
                          background: PASSITON.paper,
                          opacity: patchOpacity,
                          zIndex: 1,
                          pointerEvents: 'none',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: 4,
                            top: 8,
                            width: r.w,
                            height: r.h - 16,
                            borderRadius: 12,
                            border: '1.5px dashed rgba(37, 60, 150, 0.22)',
                            background: 'rgba(196, 231, 229, 0.14)',
                            boxSizing: 'border-box',
                            opacity: slotHint,
                          }}
                        />
                      </div>
                    ) : null}
                    {contact}
                    {flyer}
                    {seam}
                  </React.Fragment>
                );
              })}

              {/* After Owner clicks Accept (f196): flip row 2 actions into Accepted + Transaction room! */}
              {acceptedPop > 0.02 ? (
                <>
                  {/* Replace "Requested" pill with mint "Accepted" pill (with clean breathing gap from title) */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 936,
                      top: 509,
                      width: 78,
                      height: 24,
                      background: PASSITON.paper,
                      zIndex: 5,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 939,
                      top: 511,
                      padding: '3px 11px',
                      borderRadius: 999,
                      background: '#dff5f1',
                      border: '1px solid #82d4c8',
                      color: '#0f766e',
                      fontFamily: FONT_SANS,
                      fontSize: 11,
                      fontWeight: 700,
                      opacity: Math.min(1, acceptedPop * 1.6),
                      zIndex: 6,
                    }}
                  >
                    Accepted ✓
                  </div>
                  {/* Replace Accept + Decline buttons with "Open Transaction room ↗" */}
                  <div
                    style={{
                      position: 'absolute',
                      left: ACCEPT_BTN.x - 10,
                      top: ACCEPT_BTN.y - 2,
                      width: 168,
                      height: 40,
                      borderRadius: 999,
                      background: PASSITON.surface,
                      border: `1.5px solid ${ACC}`,
                      color: PASSITON.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontFamily: FONT_SANS,
                      fontSize: 12,
                      fontWeight: 700,
                      boxShadow: softShadow(8, { color: PASSITON.ink }),
                      opacity: Math.min(1, acceptedPop * 1.6),
                      transform: `scale(${(0.9 + 0.1 * acceptedPop).toFixed(3)})`,
                      zIndex: 6,
                    }}
                  >
                    <span>Transaction room ↗</span>
                  </div>
                </>
              ) : null}
            </PageCam2D>

            {/* Screen-space PassItOn confirmation toast after Accept click */}
            {acceptedPop > 0.02 ? (
              <div
                style={{
                  position: 'absolute',
                  right: 54,
                  top: 46,
                  padding: '16px 26px',
                  borderRadius: 18,
                  background: PASSITON.ink,
                  color: '#ffffff',
                  border: `1.5px solid ${PASSITON.surface}`,
                  boxShadow: '0 22px 54px rgba(10, 18, 48, 0.34)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  fontWeight: 700,
                  opacity: Math.min(1, acceptedPop * 1.5),
                  transform: `translateY(${((1 - acceptedPop) * -22).toFixed(1)}px)`,
                  zIndex: 35,
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: PASSITON.surface,
                    color: PASSITON.ink,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                  }}
                >
                  ✓
                </span>
                <span>Request accepted! Private Transaction Room unlocked.</span>
              </div>
            ) : null}

            {/* Part B ripple + cursor */}
            {ripB >= 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: curBX - 42,
                  top: curBY - 42,
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  border: `3.5px solid ${alpha(ACC, (1 - ripB) * 0.95)}`,
                  background: alpha(ACC, (1 - ripB) * 0.14),
                  transform: `scale(${(0.32 + EASE.out(ripB) * 1.3).toFixed(3)})`,
                  pointerEvents: 'none',
                  zIndex: 40,
                }}
              />
            )}
            {curBVis > 0.01 ? (
              <div style={{ position: 'absolute', left: curBX, top: curBY, opacity: curBVis, pointerEvents: 'none', zIndex: 41 }}>
                <PointerCursor press={pressB} />
              </div>
            ) : null}

            <Vignette strength={0.09} color={PASSITON.ink} inner={0.58} />
            <Grain opacity={0.03} />
          </AbsoluteFill>
        ) : null}
      </SpeedBlur>

      <WalkthroughCaption
        frame={frame}
        segments={[
          { step: 'STEP 2', text: 'Offer your item & send request', from: 10, to: 96 },
          { step: 'STEP 2', text: 'Owner accepts to open the room', from: 116, to: 258 },
        ]}
      />
    </AbsoluteFill>
  );
};

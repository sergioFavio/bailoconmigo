import { useEffect, useRef, useState, useCallback } from 'react';
import { PoseLandmarker, FilesetResolver, DrawingUtils } from '@mediapipe/tasks-vision';
import { choreographies, interpolatePose, type PoseFrame, type Joint } from '../utils/choreography';
import { AudioEngine } from '../utils/audioEngine';

interface Props {
  style: string;
  onBack: () => void;
}

const CAMERA_TIMEOUT_MS = 8000;

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error(message)), ms);
    promise
      .then(resolve, reject)
      .finally(() => window.clearTimeout(timeout));
  });
}

// ----- Capsule helper (volumetric limb segment) -----
function drawCapsule(
  ctx: CanvasRenderingContext2D,
  pa: { x: number; y: number },
  pb: { x: number; y: number },
  radius: number,
  fillStyle: string,
  strokeStyle: string,
  glowColor: string,
  alpha = 0.82,
) {
  const dx = pb.x - pa.x;
  const dy = pb.y - pa.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return;
  const nx = (-dy / len) * radius;
  const ny = (dx / len) * radius;
  const theta = Math.atan2(ny, nx);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 18;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(pa.x + nx, pa.y + ny);
  ctx.lineTo(pb.x + nx, pb.y + ny);
  ctx.arc(pb.x, pb.y, radius, theta, theta + Math.PI, false);
  ctx.lineTo(pa.x - nx, pa.y - ny);
  ctx.arc(pa.x, pa.y, radius, theta + Math.PI, theta, false);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 10;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = alpha * 0.9;
  ctx.stroke();
  ctx.restore();
}

// ----- Human holographic avatar with clothing -----
function drawHologramAvatar(
  ctx: CanvasRenderingContext2D,
  pose: PoseFrame,
  w: number,
  h: number,
  color: string,
  t: number,
) {
  ctx.clearRect(0, 0, w, h);

  // Background grid
  ctx.strokeStyle = `${color}12`;
  ctx.lineWidth = 0.5;
  const gridSize = 30;
  for (let gx = 0; gx < w; gx += gridSize) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += gridSize) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }

  // Scanline
  const scanY = ((t * 0.4) % 1) * h;
  const scanGrad = ctx.createLinearGradient(0, scanY - 20, 0, scanY + 20);
  scanGrad.addColorStop(0, `${color}00`);
  scanGrad.addColorStop(0.5, `${color}1a`);
  scanGrad.addColorStop(1, `${color}00`);
  ctx.fillStyle = scanGrad;
  ctx.fillRect(0, scanY - 20, w, 40);

  const tc = (j: Joint) => ({ x: j.x * w, y: j.y * h });

  const nose  = tc(pose.nose);
  const lSh   = tc(pose.leftShoulder);
  const rSh   = tc(pose.rightShoulder);
  const lEl   = tc(pose.leftElbow);
  const rEl   = tc(pose.rightElbow);
  const lWr   = tc(pose.leftWrist);
  const rWr   = tc(pose.rightWrist);
  const lHip  = tc(pose.leftHip);
  const rHip  = tc(pose.rightHip);
  const lKn   = tc(pose.leftKnee);
  const rKn   = tc(pose.rightKnee);
  const lAn   = tc(pose.leftAnkle);
  const rAn   = tc(pose.rightAnkle);

  const headR  = 26;
  const headCx = nose.x;
  const headCy = nose.y - 8;
  const neckBot = { x: (lSh.x + rSh.x) * 0.5, y: (lSh.y + rSh.y) * 0.5 };

  // ---- SHOES (drawn first so legs overlay the top) ----
  [
    { ankle: lAn, dir: -1 },  // left foot toe points left
    { ankle: rAn, dir:  1 },  // right foot toe points right
  ].forEach(({ ankle, dir }) => {
    const footLen = 28;
    const footH   = 13;
    const soleH   = 4;
    const toeX    = ankle.x + dir * footLen * 0.75;
    const heelX   = ankle.x - dir * 8;
    const topY    = ankle.y - 2;
    const botY    = ankle.y + footH;
    const soleY   = ankle.y + footH + soleH;

    ctx.save();
    ctx.globalAlpha = 0.90;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;

    // Shoe upper body
    const shoeGrad = ctx.createLinearGradient(heelX, topY, toeX, botY);
    shoeGrad.addColorStop(0, `${color}60`);
    shoeGrad.addColorStop(1, `${color}40`);
    ctx.fillStyle = shoeGrad;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(heelX, topY + 3);
    ctx.quadraticCurveTo(heelX - dir * 1, topY, heelX + dir * 4, topY);
    ctx.lineTo(toeX - dir * 5, topY - 1);
    ctx.quadraticCurveTo(toeX + dir * 2, topY - 1, toeX + dir * 2, topY + 5);
    ctx.lineTo(toeX + dir * 2, botY - soleH);
    ctx.lineTo(toeX + dir * 3, soleY);           // sole front
    ctx.lineTo(heelX - dir * 2, soleY);           // sole back
    ctx.lineTo(heelX - dir * 1, botY - soleH);
    ctx.lineTo(heelX, topY + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sole accent line
    ctx.beginPath();
    ctx.moveTo(heelX - dir * 2, soleY - 1.5);
    ctx.lineTo(toeX + dir * 3, soleY - 1.5);
    ctx.strokeStyle = `${color}cc`;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.55;
    ctx.stroke();

    // Lace details
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.65;
    for (let i = 0; i < 3; i++) {
      const lx = ankle.x + dir * (i * 6 + 2);
      const ly = topY + 3;
      ctx.fillRect(lx - 2, ly, 4, 2);
    }

    ctx.restore();
  });

  // ---- PANTS: upper + lower legs ----
  const pantsFill   = `${color}30`;
  const pantsStroke = `${color}85`;
  drawCapsule(ctx, lHip, lKn, 13, pantsFill, pantsStroke, color, 0.82);
  drawCapsule(ctx, rHip, rKn, 13, pantsFill, pantsStroke, color, 0.82);
  drawCapsule(ctx, lKn, lAn, 10, pantsFill, pantsStroke, color, 0.80);
  drawCapsule(ctx, rKn, rAn, 10, pantsFill, pantsStroke, color, 0.80);

  // Pants centre seam (subtle vertical line inside each leg)
  [{ top: lHip, bot: lAn }, { top: rHip, bot: rAn }].forEach(({ top, bot }) => {
    ctx.save();
    ctx.strokeStyle = `${color}55`;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.40;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bot.x, bot.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  });

  // Waistband
  const waistCX   = (lHip.x + rHip.x) / 2;
  const waistCY   = (lHip.y + rHip.y) / 2;
  const waistHalfW = Math.abs(rHip.x - lHip.x) / 2 + 14;
  ctx.save();
  ctx.strokeStyle = `${color}cc`;
  ctx.lineWidth   = 4;
  ctx.globalAlpha = 0.60;
  ctx.beginPath();
  ctx.moveTo(waistCX - waistHalfW, waistCY - 4);
  ctx.lineTo(waistCX + waistHalfW, waistCY - 4);
  ctx.stroke();
  ctx.restore();

  // Knee detail ring
  [lKn, rKn].forEach(p => {
    ctx.save();
    ctx.strokeStyle = `${color}80`;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 9, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // ---- SHIRT TORSO ----
  const midShY  = (lSh.y + rSh.y) / 2;
  const midHipY = (lHip.y + rHip.y) / 2;
  const torsoGrad = ctx.createLinearGradient(w * 0.5, midShY, w * 0.5, midHipY);
  torsoGrad.addColorStop(0,    `${color}48`);
  torsoGrad.addColorStop(0.5,  `${color}30`);
  torsoGrad.addColorStop(1,    `${color}48`);
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.shadowColor = color;
  ctx.shadowBlur  = 22;
  ctx.fillStyle   = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(lSh.x, lSh.y);
  ctx.lineTo(rSh.x, rSh.y);
  ctx.lineTo(rHip.x, rHip.y);
  ctx.lineTo(lHip.x, lHip.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `${color}a0`;
  ctx.lineWidth   = 1.8;
  ctx.stroke();
  ctx.restore();

  // Shirt horizontal texture lines
  const tLeft  = Math.min(lSh.x, lHip.x);
  const tRight = Math.max(rSh.x, rHip.x);
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = color;
  ctx.lineWidth   = 0.8;
  for (let ly = midShY + 10; ly < midHipY - 4; ly += 9) {
    ctx.beginPath();
    ctx.moveTo(tLeft + 3, ly);
    ctx.lineTo(tRight - 3, ly);
    ctx.stroke();
  }
  ctx.restore();

  // ---- SHIRT SLEEVES (upper arms) ----
  const shirtFill   = `${color}38`;
  const shirtStroke = `${color}aa`;
  drawCapsule(ctx, lSh, lEl, 10, shirtFill, shirtStroke, color, 0.83);
  drawCapsule(ctx, rSh, rEl, 10, shirtFill, shirtStroke, color, 0.83);

  // Sleeve hem at elbow
  [lEl, rEl].forEach(p => {
    ctx.save();
    ctx.strokeStyle = `${color}90`;
    ctx.lineWidth   = 2;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 9, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // ---- FOREARMS (bare skin) ----
  const skinFill   = `${color}20`;
  const skinStroke = `${color}70`;
  drawCapsule(ctx, lEl, lWr, 7, skinFill, skinStroke, color, 0.78);
  drawCapsule(ctx, rEl, rWr, 7, skinFill, skinStroke, color, 0.78);

  // ---- HANDS ----
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur  = 14;
  [lWr, rWr].forEach(p => {
    ctx.globalAlpha = 0.88;
    ctx.fillStyle   = `${color}50`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth   = 1.2;
    ctx.globalAlpha = 0.80;
    ctx.stroke();
    // Finger suggestion lines
    ctx.globalAlpha = 0.30;
    ctx.lineWidth   = 0.8;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(p.x + f * 3, p.y - 1);
      ctx.lineTo(p.x + f * 3, p.y + 8);
      ctx.stroke();
    }
  });
  ctx.restore();

  // ---- NECK ----
  const neckTop = { x: nose.x, y: nose.y + 6 };
  drawCapsule(ctx, neckTop, neckBot, 6, skinFill, skinStroke, color, 0.72);

  // ---- COLLAR (V-neck) ----
  ctx.save();
  ctx.strokeStyle = `${color}c0`;
  ctx.lineWidth   = 2;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(neckBot.x - 12, neckBot.y - 2);
  ctx.lineTo(neckBot.x,      neckBot.y + 12);
  ctx.lineTo(neckBot.x + 12, neckBot.y - 2);
  ctx.stroke();
  ctx.restore();

  // ---- HAIR (behind head) ----
  ctx.save();
  ctx.globalAlpha = 0.88;
  ctx.shadowColor = color;
  ctx.shadowBlur  = 20;
  ctx.fillStyle   = `${color}65`;
  ctx.strokeStyle = color;
  ctx.lineWidth   = 1.5;
  // Main hair mass: arc from left-temple to right-temple over the top of head
  ctx.beginPath();
  ctx.arc(headCx, headCy, headR + 6, Math.PI * 1.08, Math.PI * 1.92, false);
  ctx.arc(headCx, headCy, headR - 1, Math.PI * 1.92, Math.PI * 1.08, true);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.60;
  ctx.stroke();
  // Side hair wisps
  ctx.globalAlpha = 0.45;
  ctx.fillStyle   = `${color}50`;
  ctx.beginPath();
  ctx.ellipse(headCx - headR - 2, headCy - 2, 5, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headCx + headR + 2, headCy - 2, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ---- HEAD ----
  const headGrad = ctx.createRadialGradient(headCx - 6, headCy - 6, 2, headCx, headCy, headR);
  headGrad.addColorStop(0,    `${color}55`);
  headGrad.addColorStop(0.55, `${color}25`);
  headGrad.addColorStop(1,    `${color}55`);
  ctx.save();
  ctx.globalAlpha = 0.88;
  ctx.shadowColor = color;
  ctx.shadowBlur  = 28;
  ctx.fillStyle   = headGrad;
  ctx.beginPath();
  ctx.arc(headCx, headCy, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth   = 2;
  ctx.globalAlpha = 0.90;
  ctx.stroke();
  ctx.restore();

  // ---- EARS ----
  ctx.save();
  ctx.fillStyle   = `${color}38`;
  ctx.strokeStyle = color;
  ctx.lineWidth   = 1;
  ctx.globalAlpha = 0.70;
  ctx.shadowColor = color;
  ctx.shadowBlur  = 8;
  [headCx - headR + 1, headCx + headR - 1].forEach(ex => {
    ctx.beginPath();
    ctx.ellipse(ex, headCy + 4, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();

  // ---- FACE ----
  const eyeY = headCy - 7;

  // Eyebrows
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth   = 2;
  ctx.globalAlpha = 0.75;
  ctx.lineCap     = 'round';
  [-10, 10].forEach(xOff => {
    ctx.beginPath();
    ctx.moveTo(headCx + xOff - 5, eyeY - 6);
    ctx.quadraticCurveTo(headCx + xOff, eyeY - 8, headCx + xOff + 5, eyeY - 5);
    ctx.stroke();
  });
  ctx.restore();

  // Eyes (iris + pupil)
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur  = 12;
  [-10, 10].forEach(xOff => {
    const ex = headCx + xOff;
    // Iris
    ctx.fillStyle   = `${color}cc`;
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 4.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    ctx.fillStyle   = '#00000070';
    ctx.globalAlpha = 0.80;
    ctx.beginPath();
    ctx.ellipse(ex + 0.5, eyeY + 0.5, 2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle   = '#ffffff90';
    ctx.globalAlpha = 0.60;
    ctx.beginPath();
    ctx.arc(ex - 1.5, eyeY - 1.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Nose
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth   = 1.5;
  ctx.globalAlpha = 0.55;
  ctx.lineCap     = 'round';
  ctx.beginPath();
  ctx.moveTo(headCx, eyeY + 4);
  ctx.lineTo(headCx - 3, eyeY + 13);
  ctx.lineTo(headCx - 6, eyeY + 13);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(headCx, eyeY + 4);
  ctx.lineTo(headCx + 3, eyeY + 13);
  ctx.lineTo(headCx + 6, eyeY + 13);
  ctx.stroke();
  ctx.restore();

  // Mouth
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth   = 1.8;
  ctx.globalAlpha = 0.68;
  ctx.lineCap     = 'round';
  ctx.beginPath();
  ctx.moveTo(headCx - 8, headCy + 10);
  ctx.quadraticCurveTo(headCx, headCy + 16, headCx + 8, headCy + 10);
  ctx.stroke();
  // Upper lip line
  ctx.globalAlpha = 0.35;
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(headCx - 8, headCy + 10);
  ctx.quadraticCurveTo(headCx, headCy + 8, headCx + 8, headCy + 10);
  ctx.stroke();
  ctx.restore();

  // ---- JOINT GLOW PULSES ----
  const pulse = Math.sin(t * 4) * 0.5 + 0.5;
  [lEl, rEl, lKn, rKn].forEach(p => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = pulse * 0.32;
    ctx.lineWidth   = 1.2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // ---- HOLOGRAM FLICKER ----
  if (Math.random() < 0.03) {
    ctx.save();
    ctx.fillStyle = `${color}08`;
    ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 4);
    ctx.restore();
  }
}

// ----- User MediaPipe overlay on hologram -----
const OVERLAY_CONNECTIONS: [number, number][] = [
  [0, 11], [0, 12],          // nose → shoulders
  [11, 12],                   // shoulder bar
  [11, 13], [13, 15],         // left arm
  [12, 14], [14, 16],         // right arm
  [11, 23], [12, 24],         // torso sides
  [23, 24],                   // hip bar
  [23, 25], [25, 27],         // left leg
  [24, 26], [26, 28],         // right leg
];

const OVERLAY_KEY_JOINTS = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

function drawUserPoseOverlay(
  ctx: CanvasRenderingContext2D,
  landmarks: { x: number; y: number; z: number; visibility?: number }[],
  w: number,
  h: number,
  color: string,
) {
  if (!landmarks || landmarks.length < 29) return;

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;

  // Connections
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.72;
  OVERLAY_CONNECTIONS.forEach(([a, b]) => {
    const la = landmarks[a];
    const lb = landmarks[b];
    if (!la || !lb) return;
    if ((la.visibility ?? 1) < 0.3 || (lb.visibility ?? 1) < 0.3) return;
    ctx.beginPath();
    ctx.moveTo((1 - la.x) * w, la.y * h);
    ctx.lineTo((1 - lb.x) * w, lb.y * h);
    ctx.stroke();
  });

  // Joint dots
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  OVERLAY_KEY_JOINTS.forEach(idx => {
    const lm = landmarks[idx];
    if (!lm || (lm.visibility ?? 1) < 0.3) return;
    ctx.beginPath();
    ctx.arc((1 - lm.x) * w, lm.y * h, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

// ----- Pose scoring -----
function scorePose(userLandmarks: { x: number; y: number }[] | null, avatarPose: PoseFrame): number {
  if (!userLandmarks || userLandmarks.length < 29) return 0;

  const mpToOur: [number, keyof PoseFrame][] = [
    [0, 'nose'],
    [11, 'leftShoulder'],
    [12, 'rightShoulder'],
    [13, 'leftElbow'],
    [14, 'rightElbow'],
    [15, 'leftWrist'],
    [16, 'rightWrist'],
    [23, 'leftHip'],
    [24, 'rightHip'],
    [25, 'leftKnee'],
    [26, 'rightKnee'],
    [27, 'leftAnkle'],
    [28, 'rightAnkle'],
  ];

  let totalDist = 0;
  let count = 0;

  for (const [mpIdx, ourKey] of mpToOur) {
    const mp = userLandmarks[mpIdx];
    const av = avatarPose[ourKey] as Joint;
    if (!mp || !av) continue;
    const dx = (1 - mp.x) - av.x;
    const dy = mp.y - av.y;
    totalDist += Math.sqrt(dx * dx + dy * dy);
    count++;
  }

  if (count === 0) return 0;
  const avgDist = totalDist / count;
  return Math.max(0, Math.min(100, (1 - avgDist / 0.20) * 100)) | 0;
}

// ----- Component -----
export default function DanceSession({ style, onBack }: Props) {
  const choreo = choreographies[style];
  const videoRef = useRef<HTMLVideoElement>(null);
  const userCanvasRef = useRef<HTMLCanvasElement>(null);
  const avatarCanvasRef = useRef<HTMLCanvasElement>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
  const audioRef = useRef<AudioEngine>(new AudioEngine());
  const animFrameRef = useRef<number>(0);
  const frameStartRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);
  const currentFrameRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);
  const latestLandmarksRef = useRef<{ x: number; y: number; z: number; visibility?: number }[] | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('Inicializando...');
  const [hasStarted, setHasStarted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [cameraError, setCameraError] = useState(false);
  const [currentInstruction, setCurrentInstruction] = useState(0);
  const [beatPhase, setBeatPhase] = useState(0);

  const getFeedback = (s: number) => {
    if (s >= 80) return '¡Excelente! Sigue así';
    if (s >= 60) return '¡Muy bien! Casi perfecto';
    if (s >= 40) return 'Bien, continúa practicando';
    if (s >= 20) return 'Imita al avatar con más precisión';
    return 'Sigue los movimientos del holograma';
  };

  const getFeedbackColor = (s: number) => {
    if (s >= 80) return choreo.color;
    if (s >= 60) return '#30d158';
    if (s >= 40) return '#ffd60a';
    return '#ff453a';
  };

  const initMediaPipe = useCallback(async () => {
    setLoadingMsg('Cargando modelo de pose...');
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      poseLandmarkerRef.current = landmarker;
      setLoadingMsg('Accediendo a cámara...');
      await Promise.resolve();
      setIsLoading(false);
    } catch (e) {
      console.error('MediaPipe init error:', e);
      setLoadingMsg('Accediendo a cámara...');
      try {
        await Promise.resolve();
      } catch {
        setCameraError(true);
      }
      setIsLoading(false);
    }
  }, []);

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera API is not available in this browser');
    }

    const stream = await withTimeout(navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
      audio: false,
    }), CAMERA_TIMEOUT_MS, 'Camera permission timed out');

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch(() => undefined);
    }
  };

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const avCanvas = avatarCanvasRef.current;
      if (!avCanvas || !choreo) return;

      const avCtx = avCanvas.getContext('2d')!;
      drawHologramAvatar(avCtx, choreo.frames[0], avCanvas.width, avCanvas.height, choreo.color, performance.now() / 1000);
    });

    return () => cancelAnimationFrame(raf);
  }, [choreo]);

  useEffect(() => {
    initMediaPipe();
    audioRef.current.init(style).catch((e) => console.error('Audio preload error:', e));

    return () => {
      poseLandmarkerRef.current?.close();
      audioRef.current.destroy();
      cancelAnimationFrame(animFrameRef.current);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const startSession = async () => {
    setHasStarted(true);
    setIsRunning(true);
    pausedElapsedRef.current = 0;
    frameStartRef.current = performance.now();
    currentFrameRef.current = 0;

    try {
      if (!audioRef.current.isReady(style)) {
        await audioRef.current.init(style);
      }
      await audioRef.current.start(true);
    } catch (e) {
      console.error('Audio init error:', e);
    }

    if (!videoRef.current?.srcObject) {
      try {
        await startCamera();
        setCameraError(false);
      } catch (e) {
        console.error('Camera start error:', e);
        setCameraError(true);
      }
    }

    animate(performance.now());
  };

  const pauseSession = () => {
    pausedElapsedRef.current = performance.now() - frameStartRef.current;
    setIsRunning(false);
    audioRef.current.stop();
    cancelAnimationFrame(animFrameRef.current);
  };

  const resumeSession = async () => {
    setIsRunning(true);
    frameStartRef.current = performance.now() - pausedElapsedRef.current;

    try {
      if (!audioRef.current.isReady(style)) {
        await audioRef.current.init(style);
      }
      await audioRef.current.start(false);
    } catch (e) {
      console.error('Audio resume error:', e);
    }

    animate(performance.now());
  };

  const toggleSession = () => {
    if (isRunning) {
      pauseSession();
    } else if (hasStarted) {
      resumeSession();
    } else {
      startSession();
    }
  };

  const animate = (now: number) => {
    const elapsed = now - frameStartRef.current;
    const frames = choreo.frames;
    const totalDuration = frames.length * choreo.frameDuration;
    const t = (elapsed % totalDuration) / totalDuration;
    const frameIdx = Math.floor(t * frames.length);
    const nextIdx = (frameIdx + 1) % frames.length;
    const frameT = (t * frames.length) % 1;

    currentFrameRef.current = frameIdx;
    const interpolated = interpolatePose(frames[frameIdx], frames[nextIdx], frameT);

    const instrIdx = Math.floor((elapsed / 4000) % choreo.instructions.length);
    setCurrentInstruction(instrIdx);
    setBeatPhase(t);

    // Draw human hologram avatar
    const avCanvas = avatarCanvasRef.current;
    if (avCanvas) {
      const avCtx = avCanvas.getContext('2d')!;
      drawHologramAvatar(avCtx, interpolated, avCanvas.width, avCanvas.height, choreo.color, now / 1000);

      // Overlay user's MediaPipe pose on hologram
      if (latestLandmarksRef.current) {
        drawUserPoseOverlay(avCtx, latestLandmarksRef.current, avCanvas.width, avCanvas.height, choreo.accentColor);
      }
    }

    // Process user camera + MediaPipe
    const video = videoRef.current;
    const userCanvas = userCanvasRef.current;
    if (video && userCanvas && video.readyState >= 2) {
      const uCtx = userCanvas.getContext('2d')!;
      uCtx.save();
      uCtx.scale(-1, 1);
      uCtx.drawImage(video, -userCanvas.width, 0, userCanvas.width, userCanvas.height);
      uCtx.restore();

      if (poseLandmarkerRef.current && video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        try {
          const results = poseLandmarkerRef.current.detectForVideo(video, now);
          if (results.landmarks && results.landmarks.length > 0) {
            const lms = results.landmarks[0];
            latestLandmarksRef.current = lms;

            const drawUtils = new DrawingUtils(uCtx);
            uCtx.save();
            uCtx.scale(-1, 1);
            uCtx.translate(-userCanvas.width, 0);
            drawUtils.drawLandmarks(lms, {
              color: choreo.accentColor,
              radius: 5,
              fillColor: choreo.color,
            });
            drawUtils.drawConnectors(lms, PoseLandmarker.POSE_CONNECTIONS, {
              color: choreo.color,
              lineWidth: 3,
            });
            uCtx.restore();

            const s = scorePose(lms, interpolated);
            setScore(s);
            setFeedback(getFeedback(s));
          } else {
            latestLandmarksRef.current = null;
            setFeedback('Posiciónate frente a la cámara');
          }
        } catch {}
      }
    }

    animFrameRef.current = requestAnimationFrame(animate);
  };

  if (!choreo) return null;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#030712',
        color: '#e2e8f0',
        fontFamily: "'Syne', sans-serif",
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          borderBottom: `1px solid ${choreo.color}30`,
          background: '#0a0f1e',
        }}
      >
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onBack();
          }}
          style={{
            background: 'transparent',
            border: `1px solid ${choreo.color}60`,
            color: choreo.color,
            padding: '8px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontFamily: 'inherit',
            textDecoration: 'none',
            transition: 'all 0.2s',
          }}
        >
          ← Volver
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: choreo.color,
              boxShadow: `0 0 12px ${choreo.color}`,
              animation: isRunning ? 'pulse 1s infinite' : 'none',
            }}
          />
          <span
            style={{
              fontSize: '22px',
              fontWeight: '800',
              color: choreo.color,
              textShadow: `0 0 20px ${choreo.color}80`,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            {choreo.displayName}
          </span>
          <span style={{ fontSize: '13px', color: '#64748b' }}>{choreo.bpm} BPM</span>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '900',
              color: getFeedbackColor(score),
              textShadow: `0 0 20px ${getFeedbackColor(score)}80`,
              lineHeight: 1,
            }}
          >
            {score}
            <span style={{ fontSize: '16px', marginLeft: '4px' }}>pts</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px', gap: '16px' }}>
        {isLoading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#030712ee',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
              gap: '20px',
            }}
          >
            <div
              style={{
                width: '60px',
                height: '60px',
                border: `3px solid ${choreo.color}30`,
                borderTop: `3px solid ${choreo.color}`,
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
            <p style={{ color: choreo.color, fontSize: '16px' }}>{loadingMsg}</p>
          </div>
        )}

        {/* Dual panel */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            flex: 1,
          }}
        >
          {/* User camera panel */}
          <div
            style={{
              position: 'relative',
              borderRadius: '12px',
              overflow: 'hidden',
              border: `1px solid ${choreo.accentColor}40`,
              background: '#0a0f1e',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                zIndex: 10,
                background: '#00000080',
                backdropFilter: 'blur(4px)',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                color: choreo.accentColor,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                border: `1px solid ${choreo.accentColor}40`,
              }}
            >
              Tu Movimiento
            </div>

            <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
            <canvas
              ref={userCanvasRef}
              width={640}
              height={480}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />

            {cameraError && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  color: '#64748b',
                }}
              >
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <span style={{ fontSize: '14px' }}>Cámara no disponible</span>
              </div>
            )}
          </div>

          {/* Avatar hologram panel */}
          <div
            style={{
              position: 'relative',
              borderRadius: '12px',
              overflow: 'hidden',
              border: `1px solid ${choreo.color}50`,
              background: '#030712',
              boxShadow: `0 0 40px ${choreo.color}15 inset`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                zIndex: 10,
                background: '#00000080',
                backdropFilter: 'blur(4px)',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                color: choreo.color,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                border: `1px solid ${choreo.color}40`,
              }}
            >
              Holograma Guía
            </div>

            {/* Legend: avatar vs user */}
            <div
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                zIndex: 10,
                background: '#00000080',
                backdropFilter: 'blur(4px)',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
                border: `1px solid #ffffff10`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div style={{ width: '12px', height: '3px', background: choreo.color, borderRadius: '2px' }} />
                <span style={{ color: choreo.color }}>Avatar</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div style={{ width: '12px', height: '3px', background: choreo.accentColor, borderRadius: '2px' }} />
                <span style={{ color: choreo.accentColor }}>Tú</span>
              </div>
            </div>

            {/* Corner decorations */}
            {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((corner) => (
              <div
                key={corner}
                style={{
                  position: 'absolute',
                  ...(corner.includes('top') ? { top: '8px' } : { bottom: '8px' }),
                  ...(corner.includes('left') ? { left: '8px' } : { right: '8px' }),
                  width: '20px',
                  height: '20px',
                  borderTop: corner.includes('top') ? `2px solid ${choreo.color}` : 'none',
                  borderBottom: corner.includes('bottom') ? `2px solid ${choreo.color}` : 'none',
                  borderLeft: corner.includes('left') ? `2px solid ${choreo.color}` : 'none',
                  borderRight: corner.includes('right') ? `2px solid ${choreo.color}` : 'none',
                  zIndex: 10,
                }}
              />
            ))}

            <canvas
              ref={avatarCanvasRef}
              width={640}
              height={480}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          </div>
        </div>

        {/* Bottom controls and info */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            gap: '16px',
            alignItems: 'center',
          }}
        >
          {/* Score bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
              <span>Precisión</span>
              <span style={{ color: getFeedbackColor(score) }}>{score}%</span>
            </div>
            <div style={{ height: '6px', background: '#1e293b', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${score}%`,
                  background: `linear-gradient(90deg, ${choreo.color}, ${choreo.accentColor})`,
                  borderRadius: '3px',
                  transition: 'width 0.3s ease',
                  boxShadow: `0 0 8px ${choreo.color}80`,
                }}
              />
            </div>
            <p style={{ fontSize: '13px', color: getFeedbackColor(score), margin: 0 }}>{feedback}</p>
          </div>

          {/* Play/Stop button */}
          <button
            type="button"
            disabled={false}
            onClick={toggleSession}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              zIndex: 20,
              pointerEvents: 'auto',
              background: isRunning ? '#ffd60a20' : `${choreo.color}20`,
              border: `2px solid ${isRunning ? '#ffd60a' : choreo.color}`,
              color: isRunning ? '#ffd60a' : choreo.color,
              padding: '14px 40px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: 0,
              fontWeight: '700',
              fontFamily: 'inherit',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              transition: 'all 0.2s',
              boxShadow: isRunning ? '0 0 20px #ffd60a30' : `0 0 20px ${choreo.color}30`,
            }}
          >
            <span style={{ fontSize: '16px' }}>
              {isRunning ? 'Pausar' : hasStarted ? 'Reanudar' : 'Comenzar'}
            </span>
          </button>

          {/* Instructions */}
          <div
            style={{
              background: `${choreo.color}10`,
              border: `1px solid ${choreo.color}30`,
              borderRadius: '8px',
              padding: '12px 16px',
            }}
          >
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b', marginBottom: '4px', letterSpacing: '0.05em' }}>
              INSTRUCCIÓN
            </p>
            <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', lineHeight: 1.4 }}>
              {choreo.instructions[currentInstruction]}
            </p>
          </div>
        </div>

        {/* Beat visualizer */}
        {isRunning && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', height: '24px', alignItems: 'flex-end' }}>
            {Array.from({ length: 16 }, (_, i) => {
              const active = Math.floor(beatPhase * 16) === i;
              return (
                <div
                  key={i}
                  style={{
                    width: '6px',
                    height: active ? '24px' : '8px',
                    background: active ? choreo.color : `${choreo.color}30`,
                    borderRadius: '3px',
                    transition: 'all 0.05s',
                    boxShadow: active ? `0 0 8px ${choreo.color}` : 'none',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>
    </div>
  );
}

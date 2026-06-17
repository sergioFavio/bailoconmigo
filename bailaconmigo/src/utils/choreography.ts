// Normalized joint positions for avatar stick figure
// x: 0 (left) to 1 (right), y: 0 (top) to 1 (bottom)
// Defined relative to a 400x600 canvas space

export type Joint = {
  x: number;
  y: number;
};

export type PoseFrame = {
  nose: Joint;
  leftShoulder: Joint;
  rightShoulder: Joint;
  leftElbow: Joint;
  rightElbow: Joint;
  leftWrist: Joint;
  rightWrist: Joint;
  leftHip: Joint;
  rightHip: Joint;
  leftKnee: Joint;
  rightKnee: Joint;
  leftAnkle: Joint;
  rightAnkle: Joint;
};

export type ChoreographyData = {
  name: string;
  displayName: string;
  color: string;
  accentColor: string;
  description: string;
  bpm: number;
  frames: PoseFrame[];
  frameDuration: number; // ms per frame
  instructions: string[];
};

// Base neutral standing position
const stand = (): PoseFrame => ({
  nose: { x: 0.5, y: 0.12 },
  leftShoulder: { x: 0.38, y: 0.27 },
  rightShoulder: { x: 0.62, y: 0.27 },
  leftElbow: { x: 0.3, y: 0.42 },
  rightElbow: { x: 0.7, y: 0.42 },
  leftWrist: { x: 0.28, y: 0.56 },
  rightWrist: { x: 0.72, y: 0.56 },
  leftHip: { x: 0.42, y: 0.55 },
  rightHip: { x: 0.58, y: 0.55 },
  leftKnee: { x: 0.41, y: 0.72 },
  rightKnee: { x: 0.59, y: 0.72 },
  leftAnkle: { x: 0.40, y: 0.90 },
  rightAnkle: { x: 0.60, y: 0.90 },
});

export const choreographies: Record<string, ChoreographyData> = {
  salsa: {
    name: 'salsa',
    displayName: 'Salsa',
    color: '#ff3b30',
    accentColor: '#ff9f0a',
    description: 'Ritmo cubano lleno de energía y pasión',
    bpm: 180,
    frameDuration: 500,
    instructions: [
      'Paso básico: adelante-atrás con peso en las caderas',
      'Mueve los brazos al compás: 1-2-3, pausa, 5-6-7, pausa',
      'Las caderas se mueven de lado a lado con cada paso',
      'Mantén los hombros relajados y el torso erguido',
    ],
    frames: [
      // Frame 1: Ready, slight left weight
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.61, y: 0.27 },
        leftElbow: { x: 0.26, y: 0.40 },
        rightElbow: { x: 0.68, y: 0.40 },
        leftWrist: { x: 0.20, y: 0.50 },
        rightWrist: { x: 0.74, y: 0.50 },
        leftHip: { x: 0.41, y: 0.54 },
        rightHip: { x: 0.57, y: 0.54 },
        leftKnee: { x: 0.39, y: 0.71 },
        rightKnee: { x: 0.58, y: 0.71 },
        leftAnkle: { x: 0.38, y: 0.89 },
        rightAnkle: { x: 0.59, y: 0.89 },
      },
      // Frame 2: Step forward with left, arms open
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.23, y: 0.38 },
        rightElbow: { x: 0.72, y: 0.38 },
        leftWrist: { x: 0.15, y: 0.46 },
        rightWrist: { x: 0.80, y: 0.46 },
        leftHip: { x: 0.40, y: 0.53 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.37, y: 0.68 },
        rightKnee: { x: 0.59, y: 0.72 },
        leftAnkle: { x: 0.34, y: 0.82 },
        rightAnkle: { x: 0.60, y: 0.90 },
      },
      // Frame 3: Weight transfer, hip sway right
      {
        nose: { x: 0.52, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.28, y: 0.41 },
        rightElbow: { x: 0.70, y: 0.41 },
        leftWrist: { x: 0.22, y: 0.52 },
        rightWrist: { x: 0.76, y: 0.52 },
        leftHip: { x: 0.43, y: 0.55 },
        rightHip: { x: 0.60, y: 0.53 },
        leftKnee: { x: 0.40, y: 0.72 },
        rightKnee: { x: 0.60, y: 0.70 },
        leftAnkle: { x: 0.38, y: 0.90 },
        rightAnkle: { x: 0.60, y: 0.88 },
      },
      // Frame 4: Back step right foot
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.25, y: 0.40 },
        rightElbow: { x: 0.71, y: 0.40 },
        leftWrist: { x: 0.19, y: 0.50 },
        rightWrist: { x: 0.77, y: 0.50 },
        leftHip: { x: 0.41, y: 0.54 },
        rightHip: { x: 0.59, y: 0.56 },
        leftKnee: { x: 0.39, y: 0.71 },
        rightKnee: { x: 0.60, y: 0.73 },
        leftAnkle: { x: 0.37, y: 0.89 },
        rightAnkle: { x: 0.63, y: 0.92 },
      },
      // Frame 5: Hip sway left, arms up
      {
        nose: { x: 0.48, y: 0.12 },
        leftShoulder: { x: 0.36, y: 0.26 },
        rightShoulder: { x: 0.61, y: 0.26 },
        leftElbow: { x: 0.24, y: 0.36 },
        rightElbow: { x: 0.69, y: 0.36 },
        leftWrist: { x: 0.17, y: 0.44 },
        rightWrist: { x: 0.75, y: 0.44 },
        leftHip: { x: 0.40, y: 0.53 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.38, y: 0.70 },
        rightKnee: { x: 0.58, y: 0.72 },
        leftAnkle: { x: 0.36, y: 0.88 },
        rightAnkle: { x: 0.59, y: 0.90 },
      },
      // Frame 6: Step right, arms spread
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.63, y: 0.27 },
        leftElbow: { x: 0.22, y: 0.37 },
        rightElbow: { x: 0.74, y: 0.37 },
        leftWrist: { x: 0.14, y: 0.45 },
        rightWrist: { x: 0.82, y: 0.45 },
        leftHip: { x: 0.42, y: 0.55 },
        rightHip: { x: 0.60, y: 0.53 },
        leftKnee: { x: 0.40, y: 0.72 },
        rightKnee: { x: 0.62, y: 0.69 },
        leftAnkle: { x: 0.39, y: 0.90 },
        rightAnkle: { x: 0.65, y: 0.82 },
      },
      // Frame 7: Cross step, hip dip
      {
        nose: { x: 0.5, y: 0.13 },
        leftShoulder: { x: 0.38, y: 0.28 },
        rightShoulder: { x: 0.62, y: 0.28 },
        leftElbow: { x: 0.28, y: 0.42 },
        rightElbow: { x: 0.70, y: 0.42 },
        leftWrist: { x: 0.22, y: 0.54 },
        rightWrist: { x: 0.76, y: 0.54 },
        leftHip: { x: 0.43, y: 0.57 },
        rightHip: { x: 0.59, y: 0.55 },
        leftKnee: { x: 0.41, y: 0.74 },
        rightKnee: { x: 0.59, y: 0.71 },
        leftAnkle: { x: 0.44, y: 0.92 },
        rightAnkle: { x: 0.58, y: 0.89 },
      },
      // Frame 8: Return to center, arms settle
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.28, y: 0.41 },
        rightElbow: { x: 0.70, y: 0.41 },
        leftWrist: { x: 0.22, y: 0.52 },
        rightWrist: { x: 0.76, y: 0.52 },
        leftHip: { x: 0.42, y: 0.55 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.40, y: 0.72 },
        rightKnee: { x: 0.59, y: 0.72 },
        leftAnkle: { x: 0.39, y: 0.90 },
        rightAnkle: { x: 0.60, y: 0.90 },
      },
    ],
  },

  merengue: {
    name: 'merengue',
    displayName: 'Merengue',
    color: '#30d158',
    accentColor: '#64d2ff',
    description: 'El ritmo nacional dominicano, alegre y contagioso',
    bpm: 160,
    frameDuration: 375,
    instructions: [
      'Marcha en el lugar: izquierda-derecha alternando',
      'Las caderas se mueven con cada pisada del pie',
      'Brazos doblados a la altura de la cintura, movimiento lateral',
      'Mantén el torso derecho y los hombros relajados',
    ],
    frames: [
      // Frame 1: Left foot up (march), right hip dip
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.30, y: 0.42 },
        rightElbow: { x: 0.68, y: 0.42 },
        leftWrist: { x: 0.32, y: 0.55 },
        rightWrist: { x: 0.66, y: 0.55 },
        leftHip: { x: 0.41, y: 0.53 },
        rightHip: { x: 0.59, y: 0.57 },
        leftKnee: { x: 0.40, y: 0.65 },
        rightKnee: { x: 0.58, y: 0.73 },
        leftAnkle: { x: 0.39, y: 0.72 },
        rightAnkle: { x: 0.59, y: 0.91 },
      },
      // Frame 2: Left foot down, arms swing
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.27, y: 0.40 },
        rightElbow: { x: 0.70, y: 0.40 },
        leftWrist: { x: 0.25, y: 0.52 },
        rightWrist: { x: 0.72, y: 0.52 },
        leftHip: { x: 0.40, y: 0.55 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.39, y: 0.72 },
        rightKnee: { x: 0.58, y: 0.72 },
        leftAnkle: { x: 0.38, y: 0.90 },
        rightAnkle: { x: 0.59, y: 0.90 },
      },
      // Frame 3: Right foot up (march), left hip dip
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.30, y: 0.40 },
        rightElbow: { x: 0.68, y: 0.40 },
        leftWrist: { x: 0.30, y: 0.52 },
        rightWrist: { x: 0.68, y: 0.52 },
        leftHip: { x: 0.41, y: 0.57 },
        rightHip: { x: 0.59, y: 0.53 },
        leftKnee: { x: 0.40, y: 0.73 },
        rightKnee: { x: 0.59, y: 0.65 },
        leftAnkle: { x: 0.39, y: 0.91 },
        rightAnkle: { x: 0.60, y: 0.72 },
      },
      // Frame 4: Right foot down
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.28, y: 0.41 },
        rightElbow: { x: 0.70, y: 0.41 },
        leftWrist: { x: 0.26, y: 0.53 },
        rightWrist: { x: 0.72, y: 0.53 },
        leftHip: { x: 0.41, y: 0.55 },
        rightHip: { x: 0.59, y: 0.55 },
        leftKnee: { x: 0.40, y: 0.72 },
        rightKnee: { x: 0.59, y: 0.72 },
        leftAnkle: { x: 0.39, y: 0.90 },
        rightAnkle: { x: 0.60, y: 0.90 },
      },
      // Frame 5: Left march, arms up-left
      {
        nose: { x: 0.49, y: 0.12 },
        leftShoulder: { x: 0.36, y: 0.26 },
        rightShoulder: { x: 0.61, y: 0.26 },
        leftElbow: { x: 0.25, y: 0.36 },
        rightElbow: { x: 0.66, y: 0.36 },
        leftWrist: { x: 0.20, y: 0.45 },
        rightWrist: { x: 0.64, y: 0.45 },
        leftHip: { x: 0.40, y: 0.54 },
        rightHip: { x: 0.58, y: 0.56 },
        leftKnee: { x: 0.39, y: 0.66 },
        rightKnee: { x: 0.57, y: 0.73 },
        leftAnkle: { x: 0.38, y: 0.73 },
        rightAnkle: { x: 0.58, y: 0.91 },
      },
      // Frame 6: Both feet down, arms spread
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.36, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.22, y: 0.37 },
        rightElbow: { x: 0.74, y: 0.37 },
        leftWrist: { x: 0.14, y: 0.44 },
        rightWrist: { x: 0.82, y: 0.44 },
        leftHip: { x: 0.40, y: 0.55 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.39, y: 0.72 },
        rightKnee: { x: 0.58, y: 0.72 },
        leftAnkle: { x: 0.38, y: 0.90 },
        rightAnkle: { x: 0.59, y: 0.90 },
      },
      // Frame 7: Right march, arms up-right
      {
        nose: { x: 0.51, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.26 },
        rightShoulder: { x: 0.63, y: 0.26 },
        leftElbow: { x: 0.34, y: 0.36 },
        rightElbow: { x: 0.74, y: 0.36 },
        leftWrist: { x: 0.36, y: 0.45 },
        rightWrist: { x: 0.80, y: 0.45 },
        leftHip: { x: 0.42, y: 0.56 },
        rightHip: { x: 0.60, y: 0.54 },
        leftKnee: { x: 0.41, y: 0.73 },
        rightKnee: { x: 0.61, y: 0.66 },
        leftAnkle: { x: 0.40, y: 0.91 },
        rightAnkle: { x: 0.62, y: 0.73 },
      },
      // Frame 8: Reset
      {
        ...stand(),
      },
    ],
  },

  cumbia: {
    name: 'cumbia',
    displayName: 'Cumbia',
    color: '#bf5af2',
    accentColor: '#ffd60a',
    description: 'Ritmo colombiano con pasos típicos y elegancia',
    bpm: 130,
    frameDuration: 600,
    instructions: [
      'Paso cumbia: pie derecho al frente-lado, retroceso',
      'El cuerpo se inclina levemente con cada paso',
      'Los brazos van al frente en ángulo, alternando',
      'Rodillas levemente dobladas, movimiento fluido',
    ],
    frames: [
      // Frame 1: Start, weight right, arms forward-left
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.30, y: 0.38 },
        rightElbow: { x: 0.65, y: 0.42 },
        leftWrist: { x: 0.38, y: 0.34 },
        rightWrist: { x: 0.58, y: 0.52 },
        leftHip: { x: 0.41, y: 0.55 },
        rightHip: { x: 0.59, y: 0.55 },
        leftKnee: { x: 0.39, y: 0.72 },
        rightKnee: { x: 0.60, y: 0.72 },
        leftAnkle: { x: 0.37, y: 0.90 },
        rightAnkle: { x: 0.61, y: 0.90 },
      },
      // Frame 2: Right foot step forward-right, lean
      {
        nose: { x: 0.51, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.28 },
        rightShoulder: { x: 0.63, y: 0.28 },
        leftElbow: { x: 0.27, y: 0.40 },
        rightElbow: { x: 0.66, y: 0.38 },
        leftWrist: { x: 0.22, y: 0.50 },
        rightWrist: { x: 0.74, y: 0.34 },
        leftHip: { x: 0.42, y: 0.56 },
        rightHip: { x: 0.60, y: 0.54 },
        leftKnee: { x: 0.40, y: 0.73 },
        rightKnee: { x: 0.63, y: 0.70 },
        leftAnkle: { x: 0.39, y: 0.91 },
        rightAnkle: { x: 0.66, y: 0.85 },
      },
      // Frame 3: Cross step, both knees bent
      {
        nose: { x: 0.5, y: 0.13 },
        leftShoulder: { x: 0.37, y: 0.28 },
        rightShoulder: { x: 0.61, y: 0.28 },
        leftElbow: { x: 0.30, y: 0.40 },
        rightElbow: { x: 0.64, y: 0.40 },
        leftWrist: { x: 0.32, y: 0.50 },
        rightWrist: { x: 0.62, y: 0.50 },
        leftHip: { x: 0.42, y: 0.57 },
        rightHip: { x: 0.58, y: 0.57 },
        leftKnee: { x: 0.40, y: 0.74 },
        rightKnee: { x: 0.57, y: 0.74 },
        leftAnkle: { x: 0.38, y: 0.92 },
        rightAnkle: { x: 0.56, y: 0.90 },
      },
      // Frame 4: Left step side, arms shift
      {
        nose: { x: 0.49, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.32, y: 0.39 },
        rightElbow: { x: 0.68, y: 0.41 },
        leftWrist: { x: 0.28, y: 0.34 },
        rightWrist: { x: 0.64, y: 0.52 },
        leftHip: { x: 0.40, y: 0.54 },
        rightHip: { x: 0.58, y: 0.56 },
        leftKnee: { x: 0.37, y: 0.70 },
        rightKnee: { x: 0.58, y: 0.73 },
        leftAnkle: { x: 0.33, y: 0.85 },
        rightAnkle: { x: 0.59, y: 0.91 },
      },
      // Frame 5: Hip circle right
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.63, y: 0.27 },
        leftElbow: { x: 0.28, y: 0.38 },
        rightElbow: { x: 0.69, y: 0.38 },
        leftWrist: { x: 0.22, y: 0.46 },
        rightWrist: { x: 0.76, y: 0.46 },
        leftHip: { x: 0.44, y: 0.55 },
        rightHip: { x: 0.62, y: 0.55 },
        leftKnee: { x: 0.42, y: 0.73 },
        rightKnee: { x: 0.62, y: 0.73 },
        leftAnkle: { x: 0.41, y: 0.91 },
        rightAnkle: { x: 0.63, y: 0.91 },
      },
      // Frame 6: Back to center with flair
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.26, y: 0.40 },
        rightElbow: { x: 0.71, y: 0.40 },
        leftWrist: { x: 0.18, y: 0.48 },
        rightWrist: { x: 0.79, y: 0.48 },
        leftHip: { x: 0.41, y: 0.55 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.40, y: 0.72 },
        rightKnee: { x: 0.58, y: 0.72 },
        leftAnkle: { x: 0.39, y: 0.90 },
        rightAnkle: { x: 0.59, y: 0.90 },
      },
    ],
  },

  disco: {
    name: 'disco',
    displayName: 'Disco',
    color: '#ffd60a',
    accentColor: '#ff375f',
    description: 'Fiebre del sábado por la noche - ¡brillar en la pista!',
    bpm: 120,
    frameDuration: 500,
    instructions: [
      'Señal arriba: brazo derecho diagonal con dedo índice',
      'Alterna: brazo izquierdo diagonal opuesto',
      'Pies: paso a la derecha, junta, paso a la izquierda, junta',
      'Las caderas van en círculo con cada movimiento de brazo',
    ],
    frames: [
      // Frame 1: Classic point right-up
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.32, y: 0.40 },
        rightElbow: { x: 0.74, y: 0.22 },
        leftWrist: { x: 0.28, y: 0.52 },
        rightWrist: { x: 0.85, y: 0.10 },
        leftHip: { x: 0.41, y: 0.55 },
        rightHip: { x: 0.59, y: 0.55 },
        leftKnee: { x: 0.40, y: 0.72 },
        rightKnee: { x: 0.60, y: 0.70 },
        leftAnkle: { x: 0.39, y: 0.90 },
        rightAnkle: { x: 0.62, y: 0.87 },
      },
      // Frame 2: Transition center, hips out
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.30, y: 0.40 },
        rightElbow: { x: 0.70, y: 0.40 },
        leftWrist: { x: 0.26, y: 0.50 },
        rightWrist: { x: 0.74, y: 0.50 },
        leftHip: { x: 0.39, y: 0.53 },
        rightHip: { x: 0.61, y: 0.57 },
        leftKnee: { x: 0.38, y: 0.71 },
        rightKnee: { x: 0.61, y: 0.73 },
        leftAnkle: { x: 0.37, y: 0.89 },
        rightAnkle: { x: 0.62, y: 0.91 },
      },
      // Frame 3: Classic point left-up
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.26, y: 0.22 },
        rightElbow: { x: 0.68, y: 0.40 },
        leftWrist: { x: 0.15, y: 0.10 },
        rightWrist: { x: 0.72, y: 0.52 },
        leftHip: { x: 0.41, y: 0.55 },
        rightHip: { x: 0.59, y: 0.55 },
        leftKnee: { x: 0.40, y: 0.70 },
        rightKnee: { x: 0.59, y: 0.72 },
        leftAnkle: { x: 0.38, y: 0.87 },
        rightAnkle: { x: 0.60, y: 0.90 },
      },
      // Frame 4: Hip rotation, both arms spread
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.63, y: 0.27 },
        leftElbow: { x: 0.22, y: 0.33 },
        rightElbow: { x: 0.76, y: 0.33 },
        leftWrist: { x: 0.12, y: 0.38 },
        rightWrist: { x: 0.88, y: 0.38 },
        leftHip: { x: 0.42, y: 0.56 },
        rightHip: { x: 0.58, y: 0.54 },
        leftKnee: { x: 0.41, y: 0.73 },
        rightKnee: { x: 0.58, y: 0.71 },
        leftAnkle: { x: 0.41, y: 0.91 },
        rightAnkle: { x: 0.58, y: 0.89 },
      },
      // Frame 5: Step right, right arm up high
      {
        nose: { x: 0.51, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.28 },
        rightShoulder: { x: 0.63, y: 0.28 },
        leftElbow: { x: 0.30, y: 0.42 },
        rightElbow: { x: 0.72, y: 0.20 },
        leftWrist: { x: 0.26, y: 0.54 },
        rightWrist: { x: 0.78, y: 0.08 },
        leftHip: { x: 0.42, y: 0.56 },
        rightHip: { x: 0.60, y: 0.54 },
        leftKnee: { x: 0.41, y: 0.73 },
        rightKnee: { x: 0.63, y: 0.69 },
        leftAnkle: { x: 0.40, y: 0.91 },
        rightAnkle: { x: 0.66, y: 0.83 },
      },
      // Frame 6: Feet together, both arms at sides raised
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.37, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.24, y: 0.34 },
        rightElbow: { x: 0.74, y: 0.34 },
        leftWrist: { x: 0.20, y: 0.40 },
        rightWrist: { x: 0.78, y: 0.40 },
        leftHip: { x: 0.42, y: 0.55 },
        rightHip: { x: 0.58, y: 0.55 },
        leftKnee: { x: 0.41, y: 0.72 },
        rightKnee: { x: 0.58, y: 0.72 },
        leftAnkle: { x: 0.41, y: 0.90 },
        rightAnkle: { x: 0.58, y: 0.90 },
      },
      // Frame 7: Point down left-right crossing
      {
        nose: { x: 0.5, y: 0.12 },
        leftShoulder: { x: 0.38, y: 0.27 },
        rightShoulder: { x: 0.62, y: 0.27 },
        leftElbow: { x: 0.32, y: 0.40 },
        rightElbow: { x: 0.66, y: 0.40 },
        leftWrist: { x: 0.40, y: 0.50 },
        rightWrist: { x: 0.56, y: 0.60 },
        leftHip: { x: 0.40, y: 0.54 },
        rightHip: { x: 0.60, y: 0.56 },
        leftKnee: { x: 0.38, y: 0.70 },
        rightKnee: { x: 0.61, y: 0.73 },
        leftAnkle: { x: 0.37, y: 0.88 },
        rightAnkle: { x: 0.63, y: 0.91 },
      },
      // Frame 8: Pose center, arms medium width
      {
        ...stand(),
        leftElbow: { x: 0.26, y: 0.38 },
        rightElbow: { x: 0.72, y: 0.38 },
        leftWrist: { x: 0.22, y: 0.46 },
        rightWrist: { x: 0.76, y: 0.46 },
      },
    ],
  },
};

export function interpolatePose(a: PoseFrame, b: PoseFrame, t: number): PoseFrame {
  const lerp = (x: number, y: number) => x + (y - x) * t;
  const lerpJoint = (ja: Joint, jb: Joint): Joint => ({
    x: lerp(ja.x, jb.x),
    y: lerp(ja.y, jb.y),
  });

  return {
    nose: lerpJoint(a.nose, b.nose),
    leftShoulder: lerpJoint(a.leftShoulder, b.leftShoulder),
    rightShoulder: lerpJoint(a.rightShoulder, b.rightShoulder),
    leftElbow: lerpJoint(a.leftElbow, b.leftElbow),
    rightElbow: lerpJoint(a.rightElbow, b.rightElbow),
    leftWrist: lerpJoint(a.leftWrist, b.leftWrist),
    rightWrist: lerpJoint(a.rightWrist, b.rightWrist),
    leftHip: lerpJoint(a.leftHip, b.leftHip),
    rightHip: lerpJoint(a.rightHip, b.rightHip),
    leftKnee: lerpJoint(a.leftKnee, b.leftKnee),
    rightKnee: lerpJoint(a.rightKnee, b.rightKnee),
    leftAnkle: lerpJoint(a.leftAnkle, b.leftAnkle),
    rightAnkle: lerpJoint(a.rightAnkle, b.rightAnkle),
  };
}

// [label, viewer symbol, time in seconds, optional camera overrides]
export const gestures = {
  Idle: ['ひとやすみ', 'Idle', 1.05],
  Blink: ['まばたき', 'Blink', 0.72],
  Offer: ['どうぞ', 'Wave', 1.35, { yaw: -32 }],
  Jump: ['やったね！', 'Jump', 25 / 30, { cx: 30, cy: 350, span: 798 }],
  Tilt: ['首かしげ', 'Tilt', 1.2, { yaw: -12 }],
  Count: ['かぞえる', 'Think', 1.23, { yaw: 22 }],
  Request: ['おねがい', 'Ask', 1.18],
  GroupTen: ['10をつくる', 'Ten', 2.04, { yaw: -10 }],
  Thanks: ['ありがとう', 'Look', 1.0, { yaw: 5 }],
};

/** Clockwise degrees that park the middle of a slice under the top pointer. */
export function pointerAngle(index: number, count: number, jitter = 0) {
  const slice = 360 / count;
  const target = -((index + 0.5) * slice + jitter);
  return ((target % 360) + 360) % 360;
}

/** Several full turns, then the slice sits under the pointer. */
export function landingTurns(index: number, count: number, jitter = 0) {
  return 360 * 5 + pointerAngle(index, count, jitter);
}

export function slicePath(index: number, count: number, radius = 46) {
  const arc = (Math.PI * 2) / count;
  const start = -Math.PI / 2 + index * arc;
  const end = start + arc;
  const large = arc > Math.PI ? 1 : 0;
  const x1 = 50 + radius * Math.cos(start);
  const y1 = 50 + radius * Math.sin(start);
  const x2 = 50 + radius * Math.cos(end);
  const y2 = 50 + radius * Math.sin(end);
  return `M 50 50 L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`;
}

/** Label center, rotation, and width so the name sits in its slice and stays readable. */
export function sliceLabel(index: number, count: number) {
  if (count <= 1) return { x: 50, y: 42, rotate: 0, width: 46 };
  const arc = (Math.PI * 2) / count;
  const mid = -Math.PI / 2 + (index + 0.5) * arc;
  const radiusDeg = (mid * 180) / Math.PI;
  let textRot = radiusDeg + 90;
  textRot = ((textRot % 360) + 360) % 360;
  if (textRot > 90 && textRot < 270) textRot += 180;
  const chord = 2 * 30 * Math.sin(arc / 2);
  return {
    x: 50 + 32 * Math.cos(mid),
    y: 50 + 32 * Math.sin(mid),
    rotate: textRot,
    width: Math.max(8, chord * 0.82),
  };
}

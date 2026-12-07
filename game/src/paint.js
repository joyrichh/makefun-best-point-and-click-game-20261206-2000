export function polygon(context, points, color, stroke = null, width = 1) {
  context.beginPath();
  points.forEach((point, index) => index ? context.lineTo(...point) : context.moveTo(...point));
  context.closePath(); context.fillStyle = color; context.fill();
  if (stroke) { context.strokeStyle = stroke; context.lineWidth = width; context.stroke(); }
}

export function ellipse(context, centerX, centerY, radiusX, radiusY, color, rotation = 0) {
  context.beginPath(); context.ellipse(centerX, centerY, radiusX, radiusY, rotation, 0, Math.PI * 2); context.fillStyle = color; context.fill();
}

export function stroke(context, points, color, width = 1) {
  context.beginPath(); points.forEach((point, index) => index ? context.lineTo(...point) : context.moveTo(...point)); context.strokeStyle = color; context.lineWidth = width; context.stroke();
}

export function gradient(context, startX, startY, endX, endY, colors) {
  const fill = context.createLinearGradient(startX, startY, endX, endY);
  colors.forEach((color, index) => fill.addColorStop(index / (colors.length - 1), color)); return fill;
}

export function randomGenerator(seed) {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}

export function glow(context, centerX, centerY, radius, color) {
  const light = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius); light.addColorStop(0, color); light.addColorStop(1, '#efd09900'); context.fillStyle = light; context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
}

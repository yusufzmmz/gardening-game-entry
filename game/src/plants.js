// Bloomward — plants.js
// One job: draw one crop at one growth stage on the canvas.
// Every crop is recognisable at every stage: seed, sprout, growing,
// ready — the ready stage shows the crop's own fruit in its own colour.

import { cropById } from './config.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, h, color = '#3f7d2c') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
}

// Draw crop `cropId` at stage 0..3, centred at (cx, baseY), size s.
export function drawPlant(ctx, cropId, stage, cx, baseY, s) {
  const crop = cropById(cropId);
  if (stage === 0) {
    // Seed: a visible soil mound with three pale seeds pressed in — the old
    // two dark dots vanished on the dark soil and the plot read as empty.
    ctx.fillStyle = '#8a6a44';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 2, s * 0.22, s * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9b8';
    for (const dx of [-0.1, 0.02, 0.12]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, baseY - s * 0.06, s * 0.055, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5d3d22';
    for (const dx of [-0.1, 0.02, 0.12]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, baseY - s * 0.06, s * 0.02, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // Sprout: two fresh leaves, larger than before so the stage reads.
    leaf(ctx, cx, baseY, s * 0.55, -0.5, crop.sprout);
    leaf(ctx, cx, baseY, s * 0.55, 0.5, crop.sprout);
    return;
  }
  if (stage === 2) {
    // Growing: stem with leaves, fruit not yet out.
    stem(ctx, cx, baseY, s * 0.55);
    leaf(ctx, cx, baseY - s * 0.3, s * 0.45, -0.7, crop.sprout);
    leaf(ctx, cx, baseY - s * 0.45, s * 0.4, 0.7, crop.sprout);
    return;
  }
  // Stage 3 — ready: the crop's own shape, in its own colour.
  if (crop.shape === 'pea') {
    stem(ctx, cx, baseY, s * 0.8);
    leaf(ctx, cx, baseY - s * 0.4, s * 0.5, -0.8, crop.sprout);
    leaf(ctx, cx, baseY - s * 0.6, s * 0.5, 0.8, crop.sprout);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-0.14, -0.55], [0.12, -0.72], [-0.02, -0.38]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * s, baseY + dy * s, s * 0.09, s * 0.14, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'root') {
    leaf(ctx, cx, baseY - s * 0.15, s * 0.5, -0.6, crop.sprout);
    leaf(ctx, cx, baseY - s * 0.15, s * 0.5, 0.1, crop.sprout);
    leaf(ctx, cx, baseY - s * 0.15, s * 0.5, 0.7, crop.sprout);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - s * 0.06, s * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(cx - s * 0.06, baseY - s * 0.12, s * 0.05, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'leaf') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[0, -0.18, 0.26], [-0.2, -0.1, 0.2], [0.2, -0.1, 0.2], [0, -0.34, 0.18]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = crop.sprout;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, baseY - s * 0.18, s * 0.26, 0, Math.PI * 2); ctx.stroke();
  } else if (crop.shape === 'round') {
    stem(ctx, cx, baseY, s * 0.6);
    leaf(ctx, cx, baseY - s * 0.3, s * 0.45, -0.7, crop.sprout);
    leaf(ctx, cx, baseY - s * 0.45, s * 0.4, 0.7, crop.sprout);
    ctx.fillStyle = crop.fruit;
    const r = crop.id === 'lantern-pumpkin' ? s * 0.3 : s * 0.18;
    ctx.beginPath(); ctx.arc(cx - s * 0.08, baseY - s * 0.42, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 0.14, baseY - s * 0.3, r * 0.85, 0, Math.PI * 2); ctx.fill();
    if (crop.id === 'lantern-pumpkin') {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.08, baseY - s * 0.72); ctx.lineTo(cx - s * 0.08, baseY - s * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.14, baseY - s * 0.6); ctx.lineTo(cx + s * 0.14, baseY - s * 0.45); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.arc(cx - s * 0.14, baseY - s * 0.48, s * 0.04, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'tall') {
    stem(ctx, cx, baseY, s * 0.95, '#4a7d33');
    leaf(ctx, cx, baseY - s * 0.5, s * 0.6, -0.9, crop.sprout);
    leaf(ctx, cx, baseY - s * 0.7, s * 0.55, 0.9, crop.sprout);
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'golden-corn') {
      ctx.beginPath(); ctx.ellipse(cx, baseY - s * 0.55, s * 0.11, s * 0.24, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d9a400';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - s * 0.06, baseY - s * 0.75); ctx.lineTo(cx - s * 0.06, baseY - s * 0.35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.06, baseY - s * 0.75); ctx.lineTo(cx + s * 0.06, baseY - s * 0.35); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx, baseY - s * 0.85, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + s * 0.12, baseY - s * 0.78, s * 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx - s * 0.12, baseY - s * 0.78, s * 0.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Ready sparkle, larger so a ready crop pops at thumbnail size.
  ctx.fillStyle = '#fff7ae';
  ctx.font = `${Math.round(s * 0.36)}px sans-serif`;
  ctx.fillText('✦', cx + s * 0.3, baseY - s * 0.8);
}

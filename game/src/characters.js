// Characters drawn on canvas: Juno in her yellow raincoat, Old Bram with
// his lantern, and the harbor gull. Silhouettes first, detail second, so
// both keepers read at a glance even in a shrunk screenshot.

export function drawJuno(ctx, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(walkPhase * 0.4) * 1.5;
  const legSwing = moving ? Math.sin(walkPhase) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(10,16,28,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4 + bob, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs and boots
  ctx.strokeStyle = '#26324a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, -8);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - legSwing, -8);
  ctx.stroke();
  ctx.fillStyle = '#b33a2b';
  ctx.fillRect(-14 + legSwing, -12, 18, 8);
  ctx.fillRect(2 - legSwing, -12, 18, 8);
  // yellow raincoat, the silhouette that carries the game
  const coat = ctx.createLinearGradient(0, -150, 0, -45);
  coat.addColorStop(0, '#ffd94d');
  coat.addColorStop(1, '#f0a832');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -48);
  ctx.quadraticCurveTo(-30, -110, -16, -138);
  ctx.quadraticCurveTo(0, -148, 18, -138);
  ctx.quadraticCurveTo(30, -105, 24, -48);
  ctx.quadraticCurveTo(0, -38, -24, -48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,10,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // coat buttons and pocket
  ctx.fillStyle = '#8a5a12';
  [-120, -100, -80].forEach((yy) => { ctx.beginPath(); ctx.arc(6, yy, 3, 0, Math.PI * 2); ctx.fill(); });
  ctx.strokeStyle = 'rgba(120,70,10,0.6)';
  ctx.strokeRect(-18, -82, 16, 14);
  // arm swinging as she walks
  ctx.strokeStyle = '#e8a51f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(14, -128);
  ctx.lineTo(24 + (moving ? -legSwing * 0.5 : 2), -86);
  ctx.stroke();
  // head, hood and scarf
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(4, -158, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(2, -162, 20, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(24, -146, 12, -142);
  ctx.quadraticCurveTo(-8, -146, -18, -156);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(11, -156, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(12, -149, 5, 0.2, 1.4);
  ctx.stroke();
  ctx.fillStyle = '#2e7f86';
  ctx.fillRect(-12, -142, 30, 9);
  ctx.fillRect(10, -142, 8, 20);
  ctx.restore();
}

export function drawBram(ctx, x, y, time, lampLit) {
  const sway = Math.sin(time * 0.0012) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = 'rgba(10,16,28,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // long keeper coat
  const coat = ctx.createLinearGradient(0, -190, 0, -40);
  coat.addColorStop(0, '#31435f');
  coat.addColorStop(1, '#1d2a40');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-28, -38);
  ctx.quadraticCurveTo(-34, -130, -18, -168);
  ctx.quadraticCurveTo(0, -178, 20, -168);
  ctx.quadraticCurveTo(34, -120, 28, -38);
  ctx.quadraticCurveTo(0, -28, -28, -38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#101a2c';
  ctx.fillRect(-20, -44, 14, 40);
  ctx.fillRect(8, -44, 14, 40);
  // head, white beard, keeper cap
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -188, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9edf2';
  ctx.beginPath();
  ctx.moveTo(-16, -180);
  ctx.quadraticCurveTo(0, -140, 16, -180);
  ctx.quadraticCurveTo(0, -168, -16, -180);
  ctx.fill();
  ctx.fillStyle = '#22314a';
  ctx.fillRect(-22, -208, 44, 12);
  ctx.fillRect(-26, -198, 52, 5);
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(-6, -190, 2.2, 0, Math.PI * 2);
  ctx.arc(7, -190, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // arm holding the lantern out toward the harbor
  ctx.strokeStyle = '#2a3c58';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -160);
  ctx.lineTo(-44, -118);
  ctx.stroke();
  const flicker = 0.85 + Math.sin(time * 0.02) * 0.1 + Math.sin(time * 0.047) * 0.05;
  const glow = ctx.createRadialGradient(-52, -104, 4, -52, -104, 90 * flicker);
  glow.addColorStop(0, lampLit ? 'rgba(255,214,120,0.55)' : 'rgba(255,190,90,0.65)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-52, -104, 90 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f1622';
  ctx.lineWidth = 3;
  ctx.strokeRect(-62, -120, 20, 30);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(-58, -114, 12, 18);
  ctx.restore();
}

export function drawGull(ctx, x, y, time, startled) {
  const hop = startled ? Math.abs(Math.sin(time * 0.01)) * 8 : Math.sin(time * 0.002) * 2;
  const wing = startled ? Math.sin(time * 0.03) * 14 : 0;
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.fillStyle = '#eef2f5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d7dee6';
  ctx.beginPath();
  ctx.ellipse(-4, -4 - wing * 0.3, 20, 8, -0.5 - wing * 0.01, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f39c2c';
  ctx.beginPath();
  ctx.moveTo(29, -12);
  ctx.lineTo(42, -9);
  ctx.lineTo(29, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.arc(23, -14, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f39c2c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, 13);
  ctx.lineTo(-4, 22);
  ctx.moveTo(6, 13);
  ctx.lineTo(6, 22);
  ctx.stroke();
  ctx.restore();
}

// Scene painting: three hand-drawn canvas backgrounds with a clear focal
// point each, plus the hotspot markers that tell the player what answers
// back. All art is code; there are no image files in this game.

import { visibleHotspots } from './story.js';
import { drawBram, drawGull, drawJuno } from './characters.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function skyGradient(ctx, lampLit) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  if (lampLit) {
    sky.addColorStop(0, '#0d1b38');
    sky.addColorStop(0.55, '#1d3560');
    sky.addColorStop(1, '#3c5a7d');
  } else {
    sky.addColorStop(0, '#2b3a6e');
    sky.addColorStop(0.45, '#7a5a8c');
    sky.addColorStop(0.78, '#e08a5a');
    sky.addColorStop(1, '#f6b26b');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, 470);
  // early stars
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const stars = [[90, 60], [210, 34], [470, 52], [640, 30], [820, 66], [990, 40], [1160, 84], [560, 96], [1240, 30]];
  stars.forEach(([x, y], i) => {
    const tw = 1.4 + ((i * 37) % 3) * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, tw, 0, Math.PI * 2);
    ctx.fill();
  });
  // low sun / moon glow on the horizon
  const glow = ctx.createRadialGradient(150, 300, 10, 150, 300, 260);
  glow.addColorStop(0, lampLit ? 'rgba(210,225,255,0.35)' : 'rgba(255,190,110,0.55)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 40, 520, 460);
  ctx.fillStyle = lampLit ? '#dfe9ff' : '#ffd9a0';
  ctx.beginPath();
  ctx.arc(150, 300, lampLit ? 26 : 38, 0, Math.PI * 2);
  ctx.fill();
}

function paintSea(ctx, time, lampLit) {
  const sea = ctx.createLinearGradient(0, 300, 0, 480);
  sea.addColorStop(0, lampLit ? '#16304f' : '#3f6d8e');
  sea.addColorStop(1, lampLit ? '#0d2038' : '#2c5578');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, STAGE_W, 180);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = 322 + i * 17;
    const drift = Math.sin(time * 0.001 + i * 1.7) * 14;
    ctx.beginPath();
    ctx.moveTo(20 + drift + (i % 3) * 60, y);
    ctx.quadraticCurveTo(120 + drift, y - 5, 230 + drift, y);
    ctx.stroke();
  }
  if (lampLit) {
    const beamPath = ctx.createLinearGradient(300, 120, 1280, 420);
    beamPath.addColorStop(0, 'rgba(255,230,160,0.5)');
    beamPath.addColorStop(1, 'rgba(255,230,160,0.03)');
    ctx.fillStyle = beamPath;
    ctx.beginPath();
    ctx.moveTo(315, 108);
    ctx.lineTo(1280, 330);
    ctx.lineTo(1280, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,226,150,0.35)';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(420 + i * 130, 350 + (i % 2) * 26, 70, 4);
  }
}

function paintFerry(ctx, time, lampLit) {
  const bob = Math.sin(time * 0.0016) * 3;
  const x = lampLit ? 135 : 95;
  const y = 252 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#16233a';
  ctx.beginPath();
  ctx.moveTo(-80, 34);
  ctx.lineTo(95, 34);
  ctx.lineTo(72, 56);
  ctx.lineTo(-58, 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24365a';
  ctx.fillRect(-62, 2, 132, 32);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(-52 + i * 18, 12, 10, 9);
  ctx.fillStyle = '#0f1a2e';
  ctx.fillRect(38, -22, 12, 26);
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#ff9d6b';
  ctx.beginPath();
  ctx.arc(44, -26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-84, 60);
  ctx.quadraticCurveTo(0, 66, 96, 60);
  ctx.stroke();
  ctx.restore();
}

function paintLighthouseTower(ctx, state) {
  const lit = state.flags.lampLit;
  // tower body with keeper stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(238, 452);
  ctx.lineTo(268, 120);
  ctx.lineTo(362, 120);
  ctx.lineTo(392, 452);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(230, 110, 175, 350);
  ctx.fillStyle = '#b33a2b';
  ctx.fillRect(230, 185, 175, 52);
  ctx.fillRect(230, 300, 175, 52);
  ctx.fillStyle = 'rgba(40,50,80,0.18)';
  ctx.fillRect(350, 110, 45, 350);
  ctx.restore();
  ctx.strokeStyle = '#26324a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(238, 452);
  ctx.lineTo(268, 120);
  ctx.lineTo(362, 120);
  ctx.lineTo(392, 452);
  ctx.stroke();
  // lamp housing
  ctx.fillStyle = '#1d2a40';
  ctx.fillRect(258, 78, 114, 46);
  const lampGlass = lit ? '#ffe9a8' : '#3c5a7d';
  ctx.fillStyle = lampGlass;
  ctx.fillRect(276, 86, 78, 30);
  if (lit) {
    const glow = ctx.createRadialGradient(315, 101, 6, 315, 101, 150);
    glow.addColorStop(0, 'rgba(255,233,168,0.85)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(315, 101, 150, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#141f31';
  ctx.beginPath();
  ctx.moveTo(248, 80);
  ctx.lineTo(315, 38);
  ctx.lineTo(382, 80);
  ctx.closePath();
  ctx.fill();
  // tower window and the door hotspot
  ctx.fillStyle = lit ? '#ffd98a' : '#31435f';
  roundRect(ctx, 300, 255, 30, 42, 12);
  ctx.fill();
  ctx.fillStyle = state.flags.unlocked ? '#4a2f1d' : '#2b1d12';
  roundRect(ctx, 282, 330, 66, 122, 30);
  ctx.fill();
  ctx.strokeStyle = '#120b06';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(336, 395, 5, 0, Math.PI * 2);
  ctx.fill();
}

function paintHarbor(ctx, state, time) {
  const lit = state.flags.lampLit;
  skyGradient(ctx, lit);
  paintSea(ctx, time, lit);
  paintFerry(ctx, time, lit);
  // distant headland
  ctx.fillStyle = lit ? '#132642' : '#33456e';
  ctx.beginPath();
  ctx.moveTo(880, 300);
  ctx.quadraticCurveTo(1080, 230, 1280, 300);
  ctx.lineTo(1280, 330);
  ctx.lineTo(880, 330);
  ctx.closePath();
  ctx.fill();
  paintLighthouseTower(ctx, state);
  // keeper cottage on the right
  ctx.fillStyle = '#6e4a33';
  ctx.fillRect(1020, 320, 220, 200);
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.moveTo(1000, 324);
  ctx.lineTo(1130, 250);
  ctx.lineTo(1262, 324);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundRect(ctx, 1052, 356, 52, 52, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 4;
  ctx.strokeRect(1052, 356, 52, 52);
  ctx.beginPath();
  ctx.moveTo(1078, 356);
  ctx.lineTo(1078, 408);
  ctx.stroke();
  ctx.fillStyle = '#33200f';
  roundRect(ctx, 1150, 372, 62, 148, 8);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1200, 448, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("KEEPER'S COTTAGE", 1130, 345);
  // stone quay and harbor steps
  const quay = ctx.createLinearGradient(0, 440, 0, 720);
  quay.addColorStop(0, lit ? '#33405c' : '#5c6478');
  quay.addColorStop(1, lit ? '#1c2740' : '#39415a');
  ctx.fillStyle = quay;
  ctx.fillRect(0, 440, STAGE_W, 280);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 500 + i * 55);
    ctx.lineTo(STAGE_W, 500 + i * 55);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,214,140,0.16)';
  ctx.fillRect(0, 440, STAGE_W, 10);
  // notice board
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(498, 360, 12, 110);
  ctx.fillRect(548, 360, 12, 110);
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, 430, 248, 155, 128, 8);
  ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  ctx.fillRect(444, 262, 127, 100);
  ctx.fillStyle = '#31435f';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('FERRY', 508, 288);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('LAST CROSSING', 508, 310);
  ctx.fillStyle = '#b33a2b';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('MIDNIGHT', 508, 336);
  ctx.fillStyle = '#31435f';
  ctx.font = '10px Georgia, serif';
  ctx.fillText('LAMP DARK', 508, 352);
  ctx.fillText('SINCE TUESDAY', 508, 364);
  // fish crates
  const crate = (x, y, w, h, tone) => {
    ctx.fillStyle = tone;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(30,20,10,0.6)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
  };
  crate(120, 470, 150, 70, '#8a6238');
  crate(150, 410, 130, 64, '#9c7142');
  crate(262, 480, 110, 60, '#7a5230');
  ctx.fillStyle = '#c7d3de';
  ctx.beginPath();
  ctx.ellipse(205, 408, 26, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // tide pool with the sky in it
  const pool = ctx.createRadialGradient(675, 585, 10, 675, 585, 130);
  pool.addColorStop(0, lit ? '#ffe9a8' : '#f6b26b');
  pool.addColorStop(0.6, '#5d83a8');
  pool.addColorStop(1, '#2c4a6e');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(675, 588, 125, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(675, 588, 125, 38, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.gotDriftwood) {
    ctx.strokeStyle = '#d9c9a8';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(610, 600);
    ctx.lineTo(730, 578);
    ctx.stroke();
  }
  if (!state.flags.gotPaperBoat && state.flags.gotDriftwood) {
    ctx.fillStyle = '#f6efdd';
    ctx.beginPath();
    ctx.moveTo(688, 592);
    ctx.lineTo(718, 592);
    ctx.lineTo(706, 582);
    ctx.closePath();
    ctx.fill();
  }
  // gull post and nest
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(748, 250, 14, 230);
  ctx.fillStyle = '#6e4a33';
  ctx.fillRect(706, 238, 100, 14);
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(755, 232, 46, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.gotKey) {
    ctx.fillStyle = '#e8b93e';
    ctx.beginPath();
    ctx.arc(748, 226, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(752, 224, 16, 4);
  }
  drawGull(ctx, 770, 208, time, state.flags.gullStartled && !state.flags.gotKey);
  // rope coil and lantern post near Bram
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(860, 540, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(860, 540, 13, 0, Math.PI * 2);
  ctx.stroke();
}

function paintCottage(ctx, state, time) {
  const wall = ctx.createLinearGradient(0, 0, 0, 720);
  wall.addColorStop(0, '#5c4030');
  wall.addColorStop(0.7, '#4a3226');
  wall.addColorStop(1, '#2e1f16');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // floorboards
  ctx.fillStyle = '#3a281c';
  ctx.fillRect(0, 560, STAGE_W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < STAGE_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  // round window with the dusk in it
  const win = ctx.createRadialGradient(180, 150, 8, 180, 150, 95);
  win.addColorStop(0, '#f6b26b');
  win.addColorStop(0.6, '#7a5a8c');
  win.addColorStop(1, '#2b3a6e');
  ctx.fillStyle = win;
  ctx.beginPath();
  ctx.arc(180, 150, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241610';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(92, 150);
  ctx.lineTo(268, 150);
  ctx.moveTo(180, 62);
  ctx.lineTo(180, 238);
  ctx.stroke();
  // oil barrel
  ctx.fillStyle = '#5f6d7a';
  roundRect(ctx, 165, 390, 118, 175, 18);
  ctx.fill();
  ctx.strokeStyle = '#2c3844';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(165, 445);
  ctx.lineTo(283, 445);
  ctx.moveTo(165, 510);
  ctx.lineTo(283, 510);
  ctx.stroke();
  ctx.fillStyle = '#e8b93e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP OIL', 224, 482);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(250, 372, 16, 20);
  // chart table, logbook and drawer
  ctx.fillStyle = '#6e4a33';
  ctx.fillRect(410, 392, 240, 18);
  ctx.fillRect(430, 410, 16, 150);
  ctx.fillRect(615, 410, 16, 150);
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, 438, 414, 185, 96, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(530, 462, 7, 0, Math.PI * 2);
  ctx.fill();
  // logbook open on the table
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath();
  ctx.moveTo(462, 392);
  ctx.lineTo(522, 378);
  ctx.lineTo(582, 392);
  ctx.lineTo(582, 362);
  ctx.lineTo(522, 350);
  ctx.lineTo(462, 362);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#31435f';
  ctx.beginPath();
  ctx.moveTo(522, 350);
  ctx.lineTo(522, 378);
  ctx.stroke();
  ctx.fillStyle = '#31435f';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('OIL·POLISH', 492, 370);
  ctx.fillText('WIND·LIGHT', 552, 370);
  // stove with kettle
  ctx.fillStyle = '#232a33';
  roundRect(ctx, 715, 390, 140, 170, 14);
  ctx.fill();
  ctx.fillStyle = '#39424e';
  ctx.fillRect(765, 300, 40, 95);
  const fireGlow = state.flags.stoveLit ? 0.85 + Math.sin(time * 0.02) * 0.15 : 0;
  ctx.fillStyle = state.flags.stoveLit ? '#ff9d4d' : '#141a21';
  roundRect(ctx, 745, 440, 80, 70, 10);
  ctx.fill();
  if (state.flags.stoveLit) {
    const glow = ctx.createRadialGradient(785, 475, 6, 785, 475, 170 * fireGlow);
    glow.addColorStop(0, 'rgba(255,150,70,0.5)');
    glow.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(785, 475, 170 * fireGlow, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(765, 500);
    ctx.quadraticCurveTo(785, 455, 805, 500);
    ctx.closePath();
    ctx.fill();
  }
  // kettle
  ctx.fillStyle = '#9fb2c4';
  ctx.beginPath();
  ctx.ellipse(785, 378, 34, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(752, 372);
  ctx.lineTo(730, 358);
  ctx.lineTo(754, 362);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6d8095';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(785, 362, 20, Math.PI, Math.PI * 2);
  ctx.stroke();
  if (state.flags.stoveLit) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    const steam = Math.sin(time * 0.004) * 4;
    ctx.beginPath();
    ctx.moveTo(738, 352);
    ctx.quadraticCurveTo(730 + steam, 330, 740, 312);
    ctx.stroke();
  }
  // mantel shelf with the matchbox
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(690, 292, 200, 14);
  ctx.fillStyle = '#c7d3de';
  ctx.beginPath();
  ctx.arc(730, 276, 14, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.gotMatchbox) {
    ctx.fillStyle = '#b33a2b';
    ctx.fillRect(782, 268, 44, 24);
    ctx.fillStyle = '#f6e8c8';
    ctx.fillRect(788, 273, 32, 8);
  }
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.ellipse(852, 280, 16, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // framed photograph of Mara and young Bram
  ctx.fillStyle = '#2b1d12';
  roundRect(ctx, 958, 228, 144, 132, 8);
  ctx.fill();
  ctx.fillStyle = '#d9c9a8';
  ctx.fillRect(970, 240, 120, 108);
  ctx.fillStyle = '#7a5a8c';
  ctx.fillRect(970, 240, 120, 60);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(1018, 348);
  ctx.lineTo(1026, 268);
  ctx.lineTo(1048, 268);
  ctx.lineTo(1056, 348);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(1028, 258, 18, 12);
  ctx.fillStyle = '#31435f';
  ctx.beginPath();
  ctx.arc(1002, 306, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8c3b54';
  ctx.beginPath();
  ctx.arc(1072, 310, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('Mara, keeper, 1987', 1030, 342);
  // harbor door
  ctx.fillStyle = '#33200f';
  roundRect(ctx, 1156, 310, 100, 250, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundRect(ctx, 1180, 336, 52, 58, 6);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1172, 448, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('TO HARBOR', 1206, 296);
  // hanging lamp
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 90);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(640, 116, 6, 640, 116, 200);
  lampGlow.addColorStop(0, 'rgba(255,205,110,0.4)');
  lampGlow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(640, 116, 200, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.arc(640, 116, 20, 0, Math.PI * 2);
  ctx.fill();
}

function paintLampRoom(ctx, state, time) {
  const f = state.flags;
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#101c33');
  bg.addColorStop(0.6, '#16263f');
  bg.addColorStop(1, '#0b1526');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // riveted iron walls and floor
  ctx.strokeStyle = 'rgba(160,190,230,0.12)';
  ctx.lineWidth = 2;
  for (let x = 80; x < STAGE_W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a2a44';
  ctx.fillRect(0, 560, STAGE_W, 160);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  for (let x = 40; x < STAGE_W; x += 80) {
    ctx.beginPath();
    ctx.arc(x, 600, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // window onto the bay, ferry waiting
  const win = ctx.createLinearGradient(0, 150, 0, 370);
  win.addColorStop(0, f.lampLit ? '#1d3560' : '#7a5a8c');
  win.addColorStop(1, '#16304f');
  ctx.fillStyle = win;
  roundRect(ctx, 1052, 150, 166, 218, 12);
  ctx.fill();
  ctx.strokeStyle = '#060d18';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1076 + i * 24, 300 + Math.sin(time * 0.002 + i) * 2, 13, 9);
  ctx.fillStyle = '#16233a';
  ctx.fillRect(1066, 310, 138, 16);
  if (f.lampLit) {
    ctx.fillStyle = 'rgba(255,233,168,0.5)';
    ctx.beginPath();
    ctx.moveTo(1052, 240);
    ctx.lineTo(1218, 300);
    ctx.lineTo(1218, 340);
    ctx.closePath();
    ctx.fill();
  }
  // stairs down on the left
  ctx.fillStyle = '#22314a';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(96 + i * 8, 420 + i * 30, 120 - i * 10, 14);
  ctx.strokeStyle = '#31435f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(100, 400);
  ctx.lineTo(210, 540);
  ctx.stroke();
  ctx.fillStyle = '#cfe0f2';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STAIRS DOWN', 160, 392);
  // the great lens, focal point of the room
  const lensCx = 720;
  const lensCy = 290;
  const clarity = f.lensClean ? 1 : 0.35;
  const lensGlow = ctx.createRadialGradient(lensCx, lensCy, 20, lensCx, lensCy, 330);
  lensGlow.addColorStop(0, f.lampLit ? 'rgba(255,233,168,0.75)' : `rgba(170,205,255,${0.28 * clarity})`);
  lensGlow.addColorStop(1, 'rgba(170,205,255,0)');
  ctx.fillStyle = lensGlow;
  ctx.beginPath();
  ctx.arc(lensCx, lensCy, 330, 0, Math.PI * 2);
  ctx.fill();
  // lens pedestal and reservoir
  ctx.fillStyle = '#2a3c58';
  ctx.fillRect(600, 430, 240, 130);
  ctx.fillStyle = '#3c5a7d';
  roundRect(ctx, 478, 448, 132, 112, 14);
  ctx.fill();
  ctx.strokeStyle = '#060d18';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = f.oilPoured ? '#e8b93e' : '#31435f';
  const oilH = f.oilPoured ? 74 : 12;
  ctx.fillRect(494, 448 + 112 - 14 - oilH, 100, oilH);
  ctx.fillStyle = '#eaf2fb';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('OIL', 544, 478);
  // prism rings
  for (let ring = 5; ring >= 1; ring -= 1) {
    const r = ring * 30;
    const grad = ctx.createRadialGradient(lensCx - r * 0.3, lensCy - r * 0.3, 4, lensCx, lensCy, r);
    grad.addColorStop(0, f.lampLit ? '#fff3c4' : '#dbeafe');
    grad.addColorStop(0.7, f.lampLit ? '#ffd98a' : '#7fb0dd');
    grad.addColorStop(1, '#31567e');
    ctx.fillStyle = grad;
    ctx.globalAlpha = f.lensClean ? 0.95 : 0.55;
    ctx.beginPath();
    ctx.arc(lensCx, lensCy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(10,25,45,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // lens frame
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(lensCx, lensCy, 158, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lensCx - 158, lensCy);
  ctx.lineTo(lensCx + 158, lensCy);
  ctx.moveTo(lensCx, lensCy - 158);
  ctx.lineTo(lensCx, lensCy + 158);
  ctx.stroke();
  if (!f.lensClean) {
    ctx.fillStyle = 'rgba(220,232,245,0.4)';
    ctx.beginPath();
    ctx.arc(lensCx, lensCy, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eaf2fb';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('fogged glass', lensCx, lensCy + 196);
  }
  // wick and flame
  ctx.fillStyle = '#101a2c';
  ctx.fillRect(692, 392, 56, 40);
  if (f.lampLit) {
    const flicker = 1 + Math.sin(time * 0.03) * 0.08;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(720, 338 * flicker + 40);
    ctx.quadraticCurveTo(744, 382, 720, 396);
    ctx.quadraticCurveTo(696, 382, 720, 338 * flicker + 40);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(720, 384, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#c9b083';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(720, 392);
    ctx.lineTo(720, 372);
    ctx.stroke();
  }
  // crank socket or the fitted crank
  ctx.fillStyle = '#22314a';
  roundRect(ctx, 928, 408, 114, 114, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (f.crankFitted) {
    const angle = f.crankTurns * (Math.PI * 2 / 3) + (f.lampLit ? time * 0.0006 : 0);
    ctx.save();
    ctx.translate(985, 465);
    ctx.rotate(angle);
    ctx.strokeStyle = '#e8b93e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(42, 0);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(50, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#eaf2fb';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`CRANK ${f.crankTurns} / 3`, 985, 548);
  } else {
    ctx.fillStyle = '#0b1526';
    ctx.fillRect(970, 450, 30, 30);
    ctx.fillStyle = '#eaf2fb';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('CRANK SOCKET', 985, 548);
  }
  // order plaque: the story clue, painted on the wall
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, 272, 96, 286, 64, 8);
  ctx.fill();
  ctx.fillStyle = '#31435f';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('OIL · POLISH · WIND · LIGHT', 415, 124);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('in that order — keeper\'s rule', 415, 146);
}

function drawHotspotMarkers(ctx, state, time, hoverId) {
  const spots = visibleHotspots(state);
  spots.forEach((spot) => {
    const hovered = spot.id === hoverId;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + 14;
    const pulse = 1 + Math.sin(time * 0.005 + cx) * 0.15;
    if (hovered) {
      ctx.strokeStyle = 'rgba(255,217,138,0.95)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,217,138,0.12)';
      roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
      ctx.fill();
    }
    // brass rivet: every usable thing carries the same small glint
    ctx.fillStyle = hovered ? '#ffe9a8' : 'rgba(232,185,62,0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, (hovered ? 7 : 5) * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,5,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

export function renderScene(ctx, state, time, hoverId, displayX, walkPhase, moving) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  if (state.scene === 'cottage') paintCottage(ctx, state, time);
  else if (state.scene === 'lamp') paintLampRoom(ctx, state, time);
  else paintHarbor(ctx, state, time);
  drawHotspotMarkers(ctx, state, time, hoverId);
  const sceneY = state.scene === 'harbor' ? 560 : 575;
  if (state.scene === 'harbor') drawBram(ctx, 960, 540, time, state.flags.lampLit);
  drawJuno(ctx, displayX, sceneY, state.facing, walkPhase, moving);
  // vignette for a painted finish
  const vig = ctx.createRadialGradient(640, 340, 320, 640, 360, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,8,16,0.32)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

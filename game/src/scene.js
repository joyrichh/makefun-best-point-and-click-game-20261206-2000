import { polygon, ellipse, stroke, gradient, randomGenerator, glow } from './paint.js';
import { drawMira, drawPip } from './character.js';

function drawArchitecture(context) {
  context.fillStyle = gradient(context, 0, 0, 700, 470, ['#6b6251', '#535d54', '#293e3e']); context.fillRect(0, 0, 1000, 500);
  polygon(context, [[0, 0], [267, 0], [235, 326], [0, 365]], '#4d5147');
  polygon(context, [[235, 325], [1000, 316], [1000, 500], [0, 500], [0, 365]], gradient(context, 0, 320, 500, 540, ['#817052', '#5f5b49', '#454d44']));
  stroke(context, [[235, 0], [235, 326], [1000, 316]], '#303e38', 8);
  stroke(context, [[242, 5], [242, 315]], '#b29a6755', 2);
  for (let plank = 0; plank < 11; plank += 1) {
    const base = -220 + plank * 145;
    stroke(context, [[300 + plank * 58, 324], [base, 500]], '#303c353c', 2);
    stroke(context, [[303 + plank * 58, 324], [base + 3, 500]], '#c6aa7150', .6);
  }
  stroke(context, [[0, 396], [1000, 369]], '#2b403744', 1); stroke(context, [[0, 460], [1000, 437]], '#293f3744', 1);
  polygon(context, [[0, 0], [1000, 0], [1000, 41], [0, 57]], '#2a3934');
  stroke(context, [[0, 57], [1000, 40]], '#b2975b60', 2);
  polygon(context, [[245, 0], [265, 0], [1000, 170], [1000, 185]], '#2a3c35');
  stroke(context, [[265, 1], [1000, 169]], '#a68f5c40', 2);
  polygon(context, [[920, 0], [940, 0], [934, 340], [917, 337]], '#263e37');
  stroke(context, [[939, 26], [935, 335]], '#b1985a55', 2);
  const random = randomGenerator(38);
  for (let mark = 0; mark < 2800; mark += 1) {
    const centerX = random() * 1000; const centerY = random() * 500;
    context.fillStyle = mark % 2 ? '#e2bf7510' : '#112a2812'; context.fillRect(centerX, centerY, 1 + random() * 13, .5 + random() * 2);
  }
}

function drawWindowFrame(context) {
  context.strokeStyle = '#213b3d'; context.lineWidth = 6; context.strokeRect(318, 61, 320, 225);
  context.fillStyle = '#3a5149'; context.fillRect(308, 56, 341, 17); context.fillRect(307, 70, 14, 222); context.fillRect(636, 64, 14, 228);
  context.fillStyle = '#b3a277'; context.fillRect(321, 69, 4, 209); context.fillRect(326, 63, 306, 4);
  context.fillStyle = '#31483f'; context.fillRect(469, 64, 13, 218); context.fillRect(321, 175, 318, 10);
  context.fillStyle = '#a89a6a'; context.fillRect(471, 66, 2, 213); context.fillRect(324, 175, 312, 2);
  polygon(context, [[306, 281], [651, 278], [667, 297], [295, 302]], '#9b926b');
  polygon(context, [[295, 302], [667, 297], [664, 309], [299, 313]], '#4c5d4c');
  polygon(context, [[293, 54], [312, 55], [298, 244], [273, 294], [262, 294]], '#526e66');
  polygon(context, [[283, 84], [297, 68], [283, 254], [273, 277]], '#71877b');
  stroke(context, [[275, 258], [297, 262]], '#ceb78a', 3);
  polygon(context, [[652, 54], [671, 55], [706, 292], [671, 289], [655, 215]], '#3d5f5d');
  stroke(context, [[668, 86], [679, 253]], '#8a9b7c55', 5);
  stroke(context, [[663, 259], [693, 257]], '#c9ae77', 3);
}

function drawFireplace(context) {
  polygon(context, [[18, 136], [182, 127], [202, 341], [20, 353]], gradient(context, 20, 130, 190, 340, ['#7e7b63', '#666b57', '#354c43']));
  const random = randomGenerator(8);
  for (let row = 0; row < 8; row += 1) {
    for (let stone = 0; stone < 4; stone += 1) {
      const startX = 23 + stone * 43 - (row % 2) * 17; const startY = 142 + row * 24;
      polygon(context, [[startX, startY], [startX + 39, startY - 2], [startX + 41, startY + 19], [startX + 1, startY + 21]], `rgba(${100 + random() * 30},${108 + random() * 20},82,.6)`, '#364c3d66', 1);
    }
  }
  context.fillStyle = '#172b28'; context.beginPath(); context.moveTo(53, 332); context.lineTo(52, 253); context.bezierCurveTo(52, 203, 155, 200, 160, 250); context.lineTo(170, 329); context.closePath(); context.fill();
  polygon(context, [[11, 328], [198, 323], [212, 354], [6, 363]], '#6c7056');
  stroke(context, [[14, 332], [197, 326]], '#b0a67a', 2);
  polygon(context, [[9, 139], [193, 127], [201, 140], [10, 154]], '#b3a17a');
  polygon(context, [[9, 154], [201, 140], [200, 152], [12, 167]], '#4b5b47');
  context.fillStyle = '#3e4f3e'; context.fillRect(25, 35, 145, 96);
  for (let row = 0; row < 3; row += 1) stroke(context, [[25, 55 + row * 27], [171, 48 + row * 27]], '#75806b40', 2);
  ellipse(context, 56, 129, 18, 4, '#2b3f36'); polygon(context, [[47, 127], [49, 94], [61, 94], [64, 127]], '#b4a984'); ellipse(context, 55, 94, 6, 3, '#d0bf8b');
  context.fillStyle = '#374c42'; context.fillRect(116, 111, 41, 17); stroke(context, [[117, 113], [154, 113]], '#a89d73', 2);
  polygon(context, [[199, 304], [219, 303], [232, 352], [207, 353]], '#30483b');
  stroke(context, [[204, 306], [218, 350]], '#a39263', 3);
  for (let log = 0; log < 4; log += 1) { polygon(context, [[35 + log * 19, 372], [47 + log * 19, 359], [63 + log * 19, 371], [49 + log * 19, 382]], '#766348'); ellipse(context, 47 + log * 19, 370, 9, 7, '#a38b5e'); ellipse(context, 47 + log * 19, 370, 5, 4, '#716345'); }
}

function drawDesk(context) {
  polygon(context, [[731, 295], [925, 289], [940, 311], [725, 320]], '#a38b5c');
  stroke(context, [[732, 298], [927, 292]], '#ddc28a', 2);
  polygon(context, [[736, 319], [926, 311], [920, 364], [740, 372]], '#5e6148');
  polygon(context, [[745, 324], [916, 318], [912, 352], [747, 360]], gradient(context, 740, 320, 900, 370, ['#9d8757', '#77734e']), '#3f523f', 2);
  stroke(context, [[751, 331], [907, 325]], '#cab17a77', 1);
  ellipse(context, 835, 340, 5, 3, '#d1af6d');
  polygon(context, [[746, 365], [758, 366], [756, 437], [741, 438]], '#3f523e');
  polygon(context, [[905, 359], [919, 357], [929, 428], [917, 432]], '#3a503d');
  stroke(context, [[745, 435], [921, 427]], '#6e7651', 5);
  polygon(context, [[746, 285], [781, 279], [801, 292], [760, 298]], '#d2c49b');
  stroke(context, [[758, 285], [784, 290]], '#5e766455', 1); stroke(context, [[765, 282], [788, 287]], '#5e766455', 1);
  ellipse(context, 905, 285, 11, 5, '#193b36'); polygon(context, [[896, 262], [913, 260], [915, 282], [896, 285]], '#839785');
  stroke(context, [[902, 267], [896, 241]], '#c6bf8a', 2); stroke(context, [[908, 268], [919, 240]], '#b6b684', 2);
  polygon(context, [[754, 145], [887, 138], [890, 211], [756, 219]], '#364e43', '#bdac7b88', 3);
  polygon(context, [[763, 152], [878, 147], [880, 203], [764, 210]], '#9a9d7a');
  stroke(context, [[769, 192], [793, 174], [819, 186], [837, 161], [870, 175]], '#607c68', 2);
  stroke(context, [[775, 198], [806, 191], [836, 195], [868, 180]], '#586f6077', 1);
  context.fillStyle = '#4b6c5c'; context.font = '8px Georgia'; context.fillText('THE NORTH REACH', 778, 160);
  ellipse(context, 947, 389, 29, 9, '#132b2955');
  polygon(context, [[930, 386], [929, 360], [962, 360], [960, 386]], '#5b7354');
  for (let leaf = 0; leaf < 9; leaf += 1) { const angle = leaf * 1.95; stroke(context, [[946, 363], [946 + Math.cos(angle) * 22, 323 + Math.sin(angle) * 22]], '#769475', 2); ellipse(context, 946 + Math.cos(angle) * 22, 323 + Math.sin(angle) * 22, 5, 13, '#6d8c70', angle); }
}

function drawRug(context, lifted) {
  polygon(context, [[248, 395], [445, 380], [515, 444], [286, 468], [210, 430]], '#2a3c3444');
  if (lifted) {
    polygon(context, [[219, 423], [250, 391], [436, 380], [496, 435], [287, 457]], '#be9e68', '#d3b681', 2);
    stroke(context, [[247, 416], [412, 398]], '#e6ca8f88', 3);
    polygon(context, [[327, 390], [436, 380], [496, 435], [364, 449], [311, 419]], '#535f4d', '#d1b17c', 3);
    polygon(context, [[327, 390], [354, 366], [394, 393], [364, 449], [311, 419]], gradient(context, 310, 380, 380, 435, ['#e5c58e', '#b29a6f', '#786b50']), '#edd2a0', 2);
    stroke(context, [[354, 371], [384, 395], [359, 438]], '#f1d7a0', 2);
    for (let thread = 0; thread < 9; thread += 1) stroke(context, [[365 + thread * 14, 449 - thread], [368 + thread * 14, 456 - thread]], '#c5aa7b', 1);
    return;
  }
  const corners = [[250, 391], [436, 380], [496, 435], [287, 457], [219, 423]];
  polygon(context, corners, '#a17754', '#c1a16c', 3);
  polygon(context, [[254, 400], [429, 389], [480, 429], [289, 445], [235, 422]], '#535f4d', '#d1b17c', 1.5);
  polygon(context, [[278, 409], [415, 399], [449, 424], [296, 435], [259, 421]], '#b19568', '#987952', 1);
  for (let diamond = 0; diamond < 5; diamond += 1) { const centerX = 290 + diamond * 29; polygon(context, [[centerX, 407], [centerX + 11, 417], [centerX, 428], [centerX - 11, 419]], '#596c55'); }
  for (let thread = 0; thread < 22; thread += 1) stroke(context, [[289 + thread * 9, 456 - thread * .85], [291 + thread * 9, 462 - thread * .85]], '#c5aa7b', 1);
}

function drawChest(context, open) {
  ellipse(context, 647, 423, 89, 12, '#142a2844');
  polygon(context, [[570, 362], [700, 356], [725, 374], [720, 417], [582, 428], [565, 408]], '#5c7056', '#293f35', 2);
  polygon(context, [[582, 378], [721, 370], [720, 417], [582, 428]], gradient(context, 580, 377, 720, 420, ['#6b8161', '#49634d']));
  for (let plank = 0; plank < 4; plank += 1) stroke(context, [[585, 390 + plank * 10], [716, 381 + plank * 10]], '#304c3e80', 1);
  if (open) {
    polygon(context, [[570, 357], [556, 292], [691, 283], [704, 350]], '#708463', '#d2bd83', 3);
    polygon(context, [[579, 345], [568, 302], [681, 294], [692, 339]], '#293f33', '#a29365', 2);
    stroke(context, [[574, 307], [682, 299]], '#b5a77566', 2);
    polygon(context, [[570, 357], [704, 350], [724, 373], [582, 384]], '#b4a275', '#d6bf86', 2);
    polygon(context, [[581, 361], [699, 355], [713, 370], [587, 378]], '#10271f');
    polygon(context, [[589, 369], [617, 360], [654, 363], [682, 357], [704, 370], [590, 377]], '#8d9770');
    stroke(context, [[607, 369], [644, 371], [672, 364]], '#c9c398', 2);
  } else {
    polygon(context, [[565, 363], [580, 341], [692, 336], [721, 355], [721, 373], [580, 382]], gradient(context, 0, 335, 0, 380, ['#91a074', '#647955']), '#294b3a', 2);
    stroke(context, [[581, 347], [692, 342]], '#c7bc8955', 1);
  }
  for (const band of [598, 687]) {
    if (open) polygon(context, [[band - 16, 293 - (band - 598) * .07], [band - 7, 292 - (band - 598) * .07], [band + 3, 347 - (band - 598) * .07], [band - 6, 348 - (band - 598) * .07]], '#b0a578');
    polygon(context, [[band - 6, open ? 382 : 342], [band + 3, open ? 381 : 341], [band + 7, 421 - (band - 598) * .07], [band - 2, 422 - (band - 598) * .07]], '#b0a578');
    for (let rivet = 0; rivet < 3; rivet += 1) ellipse(context, band + 1, 383 + rivet * 12 - (band - 598) * .07, 1.4, 1.4, '#e0cd99');
  }
  context.fillStyle = '#c5ac70'; context.fillRect(641, open ? 386 : 377, 15, open ? 9 : 19);
  if (!open) ellipse(context, 648, 385, 2.5, 3.5, '#40573f');
  context.font = 'italic 11px Georgia'; context.fillStyle = '#ced4a5aa'; context.fillText('N. R.', 621, 414);
}

function drawLantern(context, state, time) {
  const centerX = 835;
  if (state.lit) glow(context, centerX, 237, 172, '#f7c86c55');
  ellipse(context, centerX, 296, 38, 7, '#142b2655');
  context.strokeStyle = '#ceb178'; context.lineWidth = 3; context.beginPath(); context.arc(centerX, 188, 14, Math.PI, Math.PI * 2); context.stroke();
  polygon(context, [[815, 199], [855, 199], [865, 212], [806, 212]], gradient(context, 805, 0, 863, 0, ['#7f7f51', '#dfc58b', '#868456']), '#d6bd7e', 1);
  polygon(context, [[810, 215], [860, 215], [858, 274], [812, 274]], gradient(context, 809, 0, 862, 0, state.lit ? ['#bea35b66', '#fff5bdcc', '#bb984f88'] : ['#49706966', '#bdd2a340', '#243f3d88']));
  if (state.lit) {
    const flicker = Math.sin(time * 9) * 2;
    glow(context, centerX, 246, 45, '#ffdb8777');
    polygon(context, [[828, 262], [825, 251], [834, 229 + flicker], [839, 240], [844, 250], [839, 263]], '#f8cb71');
    polygon(context, [[832, 261], [832, 250], [837, 242], [839, 258]], '#fff2c4');
  } else {
    polygon(context, [[827, 265], [830, 253], [841, 253], [844, 265]], '#6f7950');
    stroke(context, [[834, 253], [835, 247]], '#dfcd95', 2);
  }
  for (const rail of [811, 835, 859]) stroke(context, [[rail, 213], [rail === 811 ? 813 : rail === 859 ? 857 : rail, 276]], rail === 835 ? '#c9b778' : '#d3ba7c', rail === 835 ? 2 : 3);
  polygon(context, [[808, 275], [861, 275], [866, 285], [804, 285]], gradient(context, 804, 0, 865, 0, ['#848252', '#e5c98b', '#777c50']), '#cdb174', 1);
  ellipse(context, centerX, 286, 32, 6, '#a39760'); stroke(context, [[809, 283], [860, 283]], '#edce8d', 1);
  ellipse(context, 864, 268, 4, 4, '#c6b87a');
}

function drawOutside(context, state, time) {
  context.save(); context.beginPath(); context.rect(321, 63, 318, 220); context.clip();
  context.fillStyle = gradient(context, 0, 62, 0, 281, ['#496775', '#879889', '#cfb58a', '#3b6567']); context.fillRect(321, 63, 318, 220);
  for (let cloud = 0; cloud < 8; cloud += 1) { const centerX = 330 + cloud * 49; const centerY = 104 + Math.sin(cloud * 2) * 13; ellipse(context, centerX, centerY, 65, 17, cloud % 2 ? '#465e6b88' : '#314e5d55'); }
  polygon(context, [[321, 183], [356, 171], [386, 177], [421, 167], [446, 181], [483, 170], [513, 174], [545, 160], [577, 166], [611, 163], [639, 174], [639, 203], [321, 204]], '#405e61');
  context.fillStyle = gradient(context, 0, 187, 0, 285, ['#3d6a71', '#6c8b83', '#3a6669']); context.fillRect(321, 187, 318, 110);
  for (let wave = 0; wave < 25; wave += 1) {
    const centerX = 325 + ((wave * 71 + time * (wave % 2 ? 2 : -2)) % 320); const centerY = 195 + (wave * 13) % 86;
    stroke(context, [[centerX, centerY], [centerX + 9, centerY - 1], [centerX + 24, centerY + 1]], '#bbcfb44d', 1);
  }
  polygon(context, [[327, 268], [348, 245], [370, 251], [389, 275], [421, 284]], '#2e4b49');
  polygon(context, [[610, 278], [621, 254], [638, 252], [650, 279]], '#2e4b49');
  polygon(context, [[383, 196], [390, 128], [406, 127], [414, 197]], '#ddd1aa');
  polygon(context, [[386, 169], [409, 170], [410, 182], [384, 181]], '#748b79');
  polygon(context, [[387, 119], [410, 119], [411, 131], [385, 131]], '#304f51');
  polygon(context, [[383, 119], [398, 108], [414, 119]], '#344e50');
  context.fillStyle = state.lit ? '#ffdc8f' : '#9eaf91'; context.fillRect(391, 122, 15, 6);
  if (state.lit) {
    const beamEnd = state.ending === 'rescue' ? 252 + Math.sin(time * .5) * 8 : 173 + Math.sin(time * .5) * 36;
    polygon(context, [[402, 124], [642, beamEnd - 70], [642, beamEnd + 32]], '#ffe5a455');
    polygon(context, [[402, 125], [642, beamEnd - 34], [642, beamEnd + 10]], '#ffedba44');
    glow(context, 399, 125, 28, '#ffe1a955');
  }
  const rescued = state.ending === 'rescue';
  const shipX = rescued ? 539 : 554;
  if (rescued) {
    stroke(context, [[563, 223], [585, 236], [610, 232], [623, 220]], '#e1d9b6bb', 2.5);
    stroke(context, [[570, 225], [592, 232], [608, 228]], '#e1d9b677', 1.5);
  }
  context.save(); context.translate(shipX, 214); context.rotate(rescued ? .22 : 0);
  const shipScale = rescued ? 1.3 : 1; context.scale(shipScale, shipScale);
  polygon(context, [[-27, -3], [22, 2], [11, 10], [-16, 10]], '#294d51', rescued ? '#d6ce9b' : undefined, rescued ? 1.5 : 0);
  stroke(context, [[0, 1], [0, -33]], '#345657', 2);
  polygon(context, [[-2, -30], [-20, -3], [-2, -5]], rescued ? '#e8dab3' : '#d2c3a380');
  polygon(context, [[3, -24], [18, 0], [3, -3]], rescued ? '#c5d0ad' : '#9cac9680');
  if (rescued) { glow(context, -20, 0, 15, '#f4cc7daa'); ellipse(context, -20, 0, 2, 2, '#fff1b8'); }
  context.restore();
  context.strokeStyle = '#d1ddd830'; context.lineWidth = .7;
  for (let drop = 0; drop < 65; drop += 1) {
    const centerX = 321 + (drop * 43 + time * 23) % 318; const centerY = 62 + (drop * 67 + time * 83) % 221;
    stroke(context, [[centerX, centerY], [centerX - 4, centerY + 10]], '#c2dbd137', .7);
  }
  context.restore();
}

function drawFire(context, time) {
  glow(context, 106, 294, 160, '#f7aa4e28'); glow(context, 109, 310, 50, '#e8904877');
  stroke(context, [[68, 320], [142, 309]], '#6c4530', 9); stroke(context, [[82, 309], [146, 323]], '#a7743f', 6);
  for (let flame = 0; flame < 7; flame += 1) {
    const centerX = 76 + flame * 10; const height = 20 + Math.sin(time * 6 + flame * 1.9) * 11;
    context.beginPath(); context.moveTo(centerX - 7, 314); context.bezierCurveTo(centerX - 14, 296, centerX + 4, 307 - height, centerX + 2, 286 - height); context.bezierCurveTo(centerX + 18, 302, centerX + 9, 312, centerX + 6, 316); context.fillStyle = flame % 2 ? '#efb567' : '#d78b4f'; context.fill();
  }
  ellipse(context, 110, 315, 22, 5, '#f4cc7c');
  for (let ember = 0; ember < 7; ember += 1) ellipse(context, 83 + ember * 9, 300 - ((time * 13 + ember * 17) % 50), 1, 1.5, '#ffc88299');
}

export function createScene(canvas) {
  const context = canvas.getContext('2d');
  const room = document.createElement('canvas'); room.width = 1200; room.height = 600;
  const backdrop = room.getContext('2d'); backdrop.scale(1.2, 1.2);
  drawArchitecture(backdrop); drawFireplace(backdrop); drawDesk(backdrop);

  function render(state, time) {
    context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, 1200, 600); context.drawImage(room, 0, 0); context.scale(1.2, 1.2);
    drawOutside(context, state, time); drawWindowFrame(context);
    polygon(context, [[330, 307], [635, 304], [774, 449], [365, 435]], '#c9c59c0b');
    drawFire(context, time); drawRug(context, state.rugLifted); drawChest(context, state.chestOpen);
    if (state.drawerOpen) {
      polygon(context, [[745, 325], [914, 319], [926, 341], [757, 350]], '#263f32');
      polygon(context, [[757, 348], [926, 339], [925, 365], [759, 376]], '#86815a', '#bda46e', 1);
      ellipse(context, 841, 358, 4, 3, '#d9ba7a');
    }
    drawLantern(context, state, time); drawMira(context, time, state);
    if (state.pip) drawPip(context, time, state.ending === 'quiet');
    const vignette = context.createRadialGradient(500, 240, 140, 500, 245, 570); vignette.addColorStop(0, '#172b2400'); vignette.addColorStop(.72, '#142c2520'); vignette.addColorStop(1, '#10292499'); context.fillStyle = vignette; context.fillRect(0, 0, 1000, 500);
    glow(context, 111, 306, 240, '#f6c56f0c');
    if (state.ending === 'quiet') { context.fillStyle = '#1a34452b'; context.fillRect(0, 0, 1000, 500); }
  }
  return { render };
}

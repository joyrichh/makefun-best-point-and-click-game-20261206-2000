import { polygon, ellipse, stroke, gradient } from './paint.js';

export function drawMira(context, time, state) {
  context.save();
  const stride = state.walk ? Math.sin(state.walk.elapsed / state.walk.duration * Math.PI * 4) * 10 : 0;
  const breath = Math.sin(time * 1.7) * 1.1 - Math.abs(stride) * .18;
  context.translate(state.mira.x, state.mira.y);
  ellipse(context, 2, 53, 39, 9, '#111b1b55');
  polygon(context, [[-20, 7], [-19 + stride, 46], [-6 + stride, 47], [0, 6]], '#263537');
  polygon(context, [[5, 6], [8 - stride, 46], [23 - stride, 46], [20, 1]], '#29393b');
  ellipse(context, -14 + stride, 48 - Math.max(0, stride) * .3, 15, 5, '#18282b'); ellipse(context, 18 - stride, 48 - Math.max(0, -stride) * .3, 15, 5, '#18282b');
  context.translate(0, breath);
  polygon(context, [[-18, -85], [14, -87], [26, -69], [29, -23], [35, 17], [-32, 17], [-28, -27], [-30, -65]], gradient(context, -30, 0, 30, 0, ['#647f7b', '#809c8c', '#3d6265']), '#344c4d', 1.5);
  polygon(context, [[-18, -85], [-4, -78], [6, -18], [-12, -23]], '#9cb1a1');
  polygon(context, [[-30, -65], [-40, -25], [-34, -13], [-23, -20], [-18, -60]], '#58777a');
  polygon(context, [[20, -67], [32, -34], [43, -45], [49, -39], [35, -15], [24, -17], [8, -54]], '#6d8d83');
  ellipse(context, 46, -43, 6, 9, '#d6ae87', .6);
  stroke(context, [[-17, -18], [23, -19]], '#b8b493', 2);
  stroke(context, [[-1, -57], [6, 8]], '#3f615e', 1.5);
  for (let button = 0; button < 3; button += 1) ellipse(context, 2 + button, -47 + button * 17, 1.6, 1.6, '#d4c293');
  polygon(context, [[-20, -18], [-10, -19], [-9, -1], [-24, -1]], '#547872');
  polygon(context, [[-10, -93], [9, -94], [12, -78], [-3, -73], [-14, -79]], '#d3ac86');
  ellipse(context, 0, -111, 21, 26, '#cba080', -.09);
  polygon(context, [[10, -127], [16, -118], [22, -108], [17, -103], [16, -96], [5, -91], [-10, -99], [-17, -117]], '#dfb795');
  polygon(context, [[-22, -116], [-19, -134], [-4, -143], [13, -138], [21, -128], [6, -125], [-3, -110], [-14, -106], [-16, -88], [-27, -93]], '#5b4540');
  ellipse(context, -23, -101, 11, 13, '#4b3d3a');
  stroke(context, [[-14, -131], [-3, -137], [11, -132]], '#9b7660', 2);
  const look = state.attention === 'rug' || state.attention === 'chest' ? 2 : 0;
  ellipse(context, 12, -113 + look, 1.8, 1.5, '#3e4140');
  stroke(context, [[9, -118 + look], [15, -117 + look]], '#775346', 1.2);
  stroke(context, [[12, -101], [17, -102]], '#93695a', 1);
  polygon(context, [[-18, -89], [-4, -84], [12, -89], [18, -80], [4, -71], [-19, -77]], '#c79861');
  polygon(context, [[-7, -77], [1, -75], [9, -47], [-2, -50]], '#d3ac70');
  context.restore();
}

export function drawPip(context, time, quiet = false) {
  context.save(); context.translate(584, 251);
  const bob = Math.sin(time * 2) * .8;
  stroke(context, [[-3, -1], [-4, 7], [-9, 8]], '#c69c63', 1.6); stroke(context, [[8, -1], [9, 7], [14, 8]], '#c69c63', 1.6);
  context.translate(0, bob);
  ellipse(context, 0, -9, 19, 11, '#e2e3cf', -.12);
  polygon(context, [[-9, -15], [-24, -12], [-34, -19], [-25, -5], [-7, -1], [11, -8]], '#a5bcb5');
  stroke(context, [[-24, -11], [-9, -6], [7, -10]], '#617e7d', 1.5);
  ellipse(context, 13, -22, 9, 12, '#eef0dc', .2);
  polygon(context, [[19, -24], [33, -21], [20, -17]], '#e0b76c');
  ellipse(context, 16, -24, 1.4, 1.4, '#203d40');
  if (quiet) stroke(context, [[12, -24], [18, -24]], '#203d40', 1.2);
  context.restore();
}

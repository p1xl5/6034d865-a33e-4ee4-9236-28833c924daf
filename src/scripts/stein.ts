// Zeichnet einen Stein in WebGL2, ohne Bibliothek.
// Das Netz und die drei Oberflächen (vorne, hinten, Rand) stammen aus Fotos der echten Steine.

export interface Modell { netz: string; vorne: string; hinten: string; rand: string }

export interface Ansicht {
  drehY: number; // 0 = Vorderseite, 180 = Rückseite, 90 = linke Flanke, -90 = rechte Flanke
  drehX: number;
  drehZ: number;
  zoom: number;
  zielX: number; // Punkt auf dem Stein, der in der Bildmitte steht
  zielY: number;
  zielZ: number;
  x: number; // Versatz in Bildhälften
  y: number;
  lichtAz: number; // 0 = von vorn, 90 = von rechts, 180 = von hinten
  lichtEl: number;
  umgebung: number;
}

// Aufbau des Netzes, muss zu NU, NK, NB, NW beim Erzeugen passen
const SPALTEN = 256, KAPPE = 26, KANTE = 5, WAND = 20;
const REIHEN = 2 * (KAPPE + KANTE) + WAND;

function netz(roh: Int16Array) {
  const n = SPALTEN + 1, f = 11;
  const d = new Float32Array(REIHEN * n * f);
  let breite = 0;
  for (let j = 0; j < REIHEN; j++) {
    const spiegel = Math.min(j, REIHEN - 1 - j);
    const rand = Math.min(1, Math.max(0, (spiegel - KAPPE + 1) / KANTE));
    const v = Math.min(1, Math.max(0, (j - KAPPE - KANTE + 1) / (WAND + 1)));
    for (let i = 0; i < n; i++) {
      const q = (j * SPALTEN + (i % SPALTEN)) * 5, o = (j * n + i) * f;
      for (let k = 0; k < 3; k++) d[o + k] = (roh[q + k] / 32767) * 1.5;
      d[o + 6] = roh[q + 3] / 32767;
      d[o + 7] = roh[q + 4] / 32767;
      d[o + 8] = i / SPALTEN;
      d[o + 9] = v;
      // Vorzeichen: vorne oder hinten, Betrag: Anteil des Rands
      d[o + 10] = (j < REIHEN / 2 ? 1 : -1) * (1 + rand);
      breite = Math.max(breite, Math.abs(d[o]));
    }
  }
  const index = new Uint32Array((REIHEN - 1) * SPALTEN * 6);
  let q = 0;
  for (let j = 0; j < REIHEN - 1; j++) {
    for (let i = 0; i < SPALTEN; i++) {
      const a = j * n + i, b = a + n;
      index.set([a, b, b + 1, a, b + 1, a + 1], q);
      q += 6;
    }
  }
  // Normalen aus den Dreiecken aufsummieren
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t] * f, index[t + 1] * f, index[t + 2] * f];
    const ux = d[b] - d[a], uy = d[b + 1] - d[a + 1], uz = d[b + 2] - d[a + 2];
    const vx = d[c] - d[a], vy = d[c + 1] - d[a + 1], vz = d[c + 2] - d[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const o of [a, b, c]) {
      d[o + 3] += nx;
      d[o + 4] += ny;
      d[o + 5] += nz;
    }
  }
  for (let j = 0; j < REIHEN; j++) {
    // Nahtspalte und Mittelpunkte schließen
    const o = j * n * f, e = o + SPALTEN * f;
    for (let k = 3; k < 6; k++) d[o + k] = d[e + k] = d[o + k] + d[e + k];
    if (j === 0 || j === REIHEN - 1) {
      for (let i = 0; i < n; i++) d.set([0, 0, j ? -1 : 1], o + i * f + 3);
    }
  }
  return { daten: d, index, breite };
}

const VERT = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec2 aUv;
layout(location=3) in vec3 aRand;
uniform mat3 uDreh;
uniform float uZoom, uAspekt, uFeld;
uniform vec2 uVersatz;
uniform vec3 uZiel;
out vec3 vObj, vNor, vNorObj, vSicht, vRand;
out vec2 vUv;
void main(){
  vec3 w = uDreh * (aPos - uZiel);
  vObj = aPos; vNorObj = normalize(aNor); vNor = uDreh * vNorObj; vUv = aUv; vRand = aRand;
  vec3 s = vec3(w.xy, w.z - 5.2);
  vSicht = -s;
  float f = 3.6 * uZoom * uFeld; // uFeld hält den Stein auf schmalen Displays im Bild
  gl_Position = vec4(s.x * f / uAspekt, s.y * f, -s.z * 1.25 - 2.25, -s.z); // nah 1, fern 9
  gl_Position.xy += uVersatz * gl_Position.w;
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp int;
in vec3 vObj, vNor, vNorObj, vSicht, vRand;
in vec2 vUv;
uniform mat3 uDreh;
uniform vec3 uLicht, uSonne, uGrund;
uniform float uUmgebung;
uniform sampler2D uVorne, uHinten, uRandbild;
out vec4 aus;

float h3(ivec3 p){
  uint n = uint(p.x)*374761393u ^ uint(p.y)*668265263u ^ uint(p.z)*2246822519u;
  n = (n ^ (n >> 13)) * 1274126177u;
  return float((n ^ (n >> 16)) >> 8) / 16777216.0;
}
// Rauschen mit Ableitung: w = Wert, xyz = Steigung
vec4 nd(vec3 x){
  ivec3 i = ivec3(floor(x)); vec3 f = fract(x);
  vec3 u = f*f*(3.0-2.0*f), du = 6.0*f*(1.0-f);
  float a=h3(i), b=h3(i+ivec3(1,0,0)), c=h3(i+ivec3(0,1,0)), d=h3(i+ivec3(1,1,0)),
        e=h3(i+ivec3(0,0,1)), g=h3(i+ivec3(1,0,1)), h=h3(i+ivec3(0,1,1)), k=h3(i+ivec3(1,1,1));
  float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+h,k6=a-b-e+g,k7=-a+b+c-d+e-g-h+k;
  return vec4(du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z, k2+k5*u.z+k4*u.x+k7*u.z*u.x, k3+k6*u.x+k5*u.y+k7*u.x*u.y),
              a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z);
}
// steil: Stufen in der Deckfläche bekommen die Oberfläche des Rands, sonst wird das Foto gestreckt
vec3 bild(vec2 a, vec2 b, float r, vec3 o, float steil){
  vec3 k = vRand.z > 0.0 ? texture(uVorne, a).rgb : texture(uHinten, a).rgb;
  k = mix(k, texture(uRandbild, vec2(0.76 + o.x*0.16, 0.5 + o.z*0.8 + o.y*0.3)).rgb, steil);
  return mix(k, texture(uRandbild, b).rgb, r);
}
float hoehe(vec3 c){ return dot(c, vec3(0.3, 0.59, 0.11)); }
void main(){
  float r = smoothstep(0.0, 1.0, abs(vRand.z) - 1.0);
  if (vRand.y > 0.001 && vRand.y < 0.999) r = 1.0;
  float steil = (1.0 - smoothstep(0.35, 0.65, abs(normalize(vNorObj).z))) * (1.0 - r);
  vec3 oa = dFdx(vObj), ob = dFdy(vObj);
  vec2 ua = dFdx(vUv), ub = dFdy(vUv), ra = dFdx(vRand.xy), rb = dFdy(vRand.xy);
  vec3 foto = bild(vUv, vRand.xy, r, vObj, steil);
  float h = hoehe(foto);
  float hx = hoehe(bild(vUv + ua, vRand.xy + ra, r, vObj + oa, steil)) - h;
  float hy = hoehe(bild(vUv + ub, vRand.xy + rb, r, vObj + ob, steil)) - h;

  // Feines Korn für die Nahaufnahme, wo die Fotos nicht mehr reichen
  float pix = length(fwidth(vObj));
  float f1 = 1.0 - smoothstep(0.25, 0.9, pix*90.0), f2 = 1.0 - smoothstep(0.25, 0.9, pix*210.0);
  vec3 p = vObj + 7.0;
  vec4 d = nd(p*90.0), e = nd(p*210.0);
  vec3 farbe = pow(foto, vec3(2.2));
  farbe = max(mix(vec3(dot(farbe, vec3(0.3,0.59,0.11))), farbe, 1.3), 0.0);
  farbe *= 1.0 + 0.22*(d.w-0.5)*f1 + 0.4*(e.w-0.5)*f2;

  // Relief aus dem Foto
  vec3 ng = normalize(vNor), v = normalize(vSicht);
  vec3 sx = dFdx(-vSicht), sy = dFdy(-vSicht);
  vec3 r1 = cross(sy, ng), r2 = cross(ng, sx);
  float det = dot(sx, r1);
  vec3 n = normalize(abs(det)*ng - sign(det)*0.013*(hx*r1 + hy*r2));
  vec3 korn = uDreh * (d.xyz*0.16*f1 + e.xyz*0.2*f2);
  n = normalize(n - (korn - dot(korn, n)*n));

  float l = max(dot(n, uLicht), 0.0) * smoothstep(-0.1, 0.2, dot(ng, uLicht));
  vec3 streu = mix(uGrund*0.75 + 0.015, uSonne*0.5 + uGrund*0.4, 0.5 + 0.5*n.y) * uUmgebung;
  vec3 hv = normalize(uLicht + v);
  float hell = smoothstep(0.62, 0.85, h); // Quarz glänzt, Sandstein kaum
  float spec = pow(max(dot(n,hv),0.0), mix(14.0, 50.0, hell)) * mix(0.03, 0.22, hell) * l;
  float rand = pow(1.0 - max(dot(ng,v),0.0), 3.0) * max(dot(ng,uLicht),0.0) * 0.3;
  vec3 col = farbe*(uSonne*l*1.75 + streu*1.25) + uSonne*(spec + rand*0.35);
  col = col*(2.51*col+0.03)/(col*(2.43*col+0.59)+0.14); // Filmkurve
  aus = vec4(pow(clamp(col,0.0,1.0), vec3(1.0/2.2)), 1.0);
}`;

const linear = (hex: string) =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as [number, number, number];

async function holen(url: string) {
  const a = await fetch(url);
  if (!a.ok) throw new Error(`${a.status} ${url}`);
  return a;
}

/** Gibt null zurück, wenn WebGL2 fehlt oder etwas nicht lädt. Dann bleibt das Standbild stehen. */
export async function zeichner(canvas: HTMLCanvasElement, modell: Modell, farben: { grund: string; licht: string }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  let roh: Int16Array, bilder: ImageBitmap[];
  try {
    const [n, ...b] = await Promise.all([
      holen(modell.netz).then((a) => a.arrayBuffer()),
      ...[modell.vorne, modell.hinten, modell.rand].map((u) => holen(u).then((a) => a.blob()).then((x) => createImageBitmap(x))),
    ] as const);
    roh = new Int16Array(n as ArrayBuffer);
    bilder = b as ImageBitmap[];
  } catch {
    return null;
  }
  const prog = gl.createProgram()!;
  for (const [art, quelle] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(art)!;
    gl.shaderSource(s, quelle);
    gl.compileShader(s);
    gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
      return null;
    }
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const { daten, index, breite } = netz(roh);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, daten, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  [[3, 0], [3, 12], [2, 24], [3, 32]].forEach(([groesse, ab], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, groesse, gl.FLOAT, false, 44, ab);
  });
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  ['uVorne', 'uHinten', 'uRandbild'].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bilder[i]);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
    bilder[i].close();
  });
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const orte = Object.fromEntries(
    ['uDreh', 'uZoom', 'uAspekt', 'uFeld', 'uVersatz', 'uZiel', 'uLicht', 'uUmgebung'].map((n) => [n, u(n)]),
  );
  gl.uniform3fv(u('uSonne'), linear(farben.licht));
  gl.uniform3fv(u('uGrund'), linear(farben.grund));

  return (a: Ansicht) => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const g = Math.PI / 180;
    const cy = Math.cos(a.drehY * g), sy = Math.sin(a.drehY * g);
    const cx = Math.cos(a.drehX * g), sx = Math.sin(a.drehX * g);
    const cz = Math.cos(a.drehZ * g), sz = Math.sin(a.drehZ * g);
    // Erst in der Bildebene kippen (Z), dann um die Hochachse (Y), dann neigen (X)
    const spalte = (x: number, y: number, z: number) => {
      const x1 = cz * x - sz * y, y1 = sz * x + cz * y;
      const x2 = cy * x1 + sy * z, z2 = -sy * x1 + cy * z;
      return [x2, cx * y1 - sx * z2, sx * y1 + cx * z2];
    };
    gl.uniformMatrix3fv(orte.uDreh, false, [...spalte(1, 0, 0), ...spalte(0, 1, 0), ...spalte(0, 0, 1)]);
    gl.uniform3f(orte.uZiel, a.zielX, a.zielY, a.zielZ);
    const el = a.lichtEl * g, az = a.lichtAz * g;
    gl.uniform3f(orte.uLicht, Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const aspekt = w / h;
    gl.uniform1f(orte.uAspekt, aspekt);
    gl.uniform1f(orte.uFeld, Math.min(0.8, (aspekt * 1.08) / breite, aspekt * 1.5));
    gl.uniform1f(orte.uZoom, a.zoom);
    gl.uniform2f(orte.uVersatz, a.x, a.y);
    gl.uniform1f(orte.uUmgebung, a.umgebung);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
  };
}

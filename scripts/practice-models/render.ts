// Draws the six models of the Chinese landing page into site/public/practice-models.
// It is not part of the build. Run it only after changing models.glsl, then look at every frame:
//   node scripts/practice-models/render.ts                      all six, as published (needs a GPU, about a minute)
//   node scripts/practice-models/render.ts <folder> 4 24 chip   a quick look: 4 frames, 24 samples, one model
// Each model gives <name>.webp, the closed still, <name>-frames.webp, a sheet from closed to open, and the same sheet
// for phones, <name>-frames-phone.webp. The page expects 16 frames, 560 by 504 pixels each, or 360 by 324 for phones. See site/components/landing/use-opening-model.ts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from '@playwright/test';

const published = fileURLToPath(new URL('../../site/public/practice-models', import.meta.url));
const [folder = published, frames = '16', samples = '128', only] = process.argv.slice(2);
const size = { width: 560, height: 504 }, phone = { width: 360, height: 324 };
// In the order of SCENE in models.glsl. The second value centres the model in its frame.
const models = [['compass', 0.72], ['web-page', 0.70], ['database', 1.02], ['layers', 1.02], ['chip', 0.78], ['laptop', 0.86]] as const;

const wholeCanvas = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
// Averages the samples, maps them to screen colours, and lays the blurred shadow under the model.
const develop = `#version 300 es
precision highp float;uniform sampler2D LIGHT,SHADE;uniform float N,M;uniform vec2 RES;out vec4 o;
void main(){
  vec4 c=texelFetch(LIGHT,ivec2(gl_FragCoord.xy),0)/N;vec3 k=c.a>0.?c.rgb/c.a:vec3(0);
  k=k*(1.+k*.02)/(1.+k*.12);k=mix(12.92*k,1.055*pow(max(k,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,k));
  float s=0.,w=0.;
  for(int y=-9;y<=9;y++)for(int x=-9;x<=9;x++){
    float g=exp(-float(x*x+y*y)/34.);w+=g;
    s+=g*texelFetch(SHADE,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),ivec2(RES)-1),0).a;}
  s=max(0.,s/w/M-.10)/.90*.62;
  vec2 e=abs(gl_FragCoord.xy/RES-.5)*2.;s*=smoothstep(1.,.62,e.x)*smoothstep(1.,.70,e.y);
  s*=smoothstep(0.,.16,s);s=floor(s*160.+.5)/160.;
  c.a=c.a>.985?1.:c.a;s*=1.-c.a;o=vec4(clamp(k,0.,1.)*c.a+vec3(.075,.14,.32)*s,c.a+s);}`;

/** Runs in the browser page. Returns the still and both sheets as WebP data URLs. */
async function drawModel({ light, wholeCanvas, develop, frames, samples, width, height, phone }: {
  light: string; wholeCanvas: string; develop: string; frames: number; samples: number; width: number; height: number;
  phone: { width: number; height: number };
}) {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width, height });
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl?.getExtension('EXT_color_buffer_float') || !gl.getExtension('EXT_float_blend')) throw new Error('This needs WebGL 2 with float blending.');

  const program = (fragment: string) => {
    const made = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, wholeCanvas], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed');
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return { made, at: (name: string) => gl.getUniformLocation(made, name) };
  };
  const target = () => {
    const texture = gl.createTexture(), buffer = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, buffer };
  };
  const trace = program(light), finish = program(develop);
  const model = target(), shadow = target(), shadowSamples = Math.ceil(samples / 3);
  gl.viewport(0, 0, width, height);
  gl.blendFunc(gl.ONE, gl.ONE);

  const [sheet, phoneSheet] = [{ width, height }, phone].map(frame => {
    const sheet = document.createElement('canvas');
    Object.assign(sheet, { width: frame.width, height: frame.height * frames });
    return sheet;
  });
  const pen = sheet.getContext('2d')!, phonePen = phoneSheet.getContext('2d')!;
  phonePen.imageSmoothingQuality = 'high';
  let still = '';
  for (let frame = 0; frame < frames; frame++) {
    gl.enable(gl.BLEND);
    gl.useProgram(trace.made);
    gl.uniform2f(trace.at('RES'), width, height);
    gl.uniform1f(trace.at('T'), frames > 1 ? frame / (frames - 1) : 0);
    for (const [buffer, count, isShadow] of [[model.buffer, samples, 0], [shadow.buffer, shadowSamples, 1]] as const) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(trace.at('SHADOW'), isShadow);
      for (let i = 0; i < count; i++) {
        gl.uniform1f(trace.at('SEED'), i + 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        // Short batches keep the browser from resetting a busy GPU.
        if (i % 8 === 7) { gl.finish(); await new Promise(done => window.setTimeout(done)); }
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.BLEND);
    gl.useProgram(finish.made);
    for (const [unit, name, { texture }] of [[0, 'LIGHT', model], [1, 'SHADE', shadow]] as const) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(finish.at(name), unit);
    }
    gl.uniform1f(finish.at('N'), samples);
    gl.uniform1f(finish.at('M'), shadowSamples);
    gl.uniform2f(finish.at('RES'), width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pen.drawImage(canvas, 0, frame * height);
    phonePen.drawImage(canvas, 0, frame * phone.height, phone.width, phone.height);
    const middle = pen.getImageData(width * 0.3, (frame + 0.4) * height, width * 0.4, height * 0.3).data;
    if (gl.isContextLost() || middle.every(value => value === 0)) throw new Error('Blank frame ' + frame);
    if (!frame) still = canvas.toDataURL('image/webp', 0.86);
  }
  return { still, sheet: sheet.toDataURL('image/webp', 0.74), phoneSheet: phoneSheet.toDataURL('image/webp', 0.8) };
}

async function render(page: Page) {
  const source = readFileSync(new URL('./models.glsl', import.meta.url), 'utf8');
  for (const [scene, [name, centre]] of models.entries()) {
    if (only && only !== name) continue;
    const light = source.replace('precision highp float;', `precision highp float;\n#define SCENE ${scene}\n#define CY ${centre.toFixed(2)}`);
    const images = await page.evaluate(drawModel, { light, wholeCanvas, develop, frames: Number(frames), samples: Number(samples), ...size, phone });
    for (const [file, url] of [[name, images.still], [name + '-frames', images.sheet], [name + '-frames-phone', images.phoneSheet]]) {
      const bytes = Buffer.from(url.split(',')[1], 'base64');
      writeFileSync(`${folder}/${file}.webp`, bytes);
      console.log(file, Math.round(bytes.length / 1024) + ' KB');
    }
  }
}

if (only && !models.some(([name]) => name === only)) throw new Error('Unknown model: ' + only);
mkdirSync(folder, { recursive: true });
const args = process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist'];
const browser = await chromium.launch({ channel: 'chromium', args });
try { await render(await browser.newPage()); } finally { await browser.close(); }

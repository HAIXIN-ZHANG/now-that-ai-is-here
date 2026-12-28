// Draws the six models of the Chinese landing page into site/public/practice-models.
// It is not part of the build. Run it only after changing models.glsl, then look at every frame:
//   node scripts/practice-models/render.ts                      all six, as published (needs a GPU, about half an hour)
//   node scripts/practice-models/render.ts <folder> 4 60 chip   a quick look: 4 frames, 60 samples, one model
// Each model gives <name>.webp, the closed still, <name>-frames.webp, a sheet from closed to open, and the same sheet
// for phones, <name>-frames-phone.webp. The page expects 16 frames, 560 by 504 pixels each, or 360 by 324 for phones. See site/components/landing/use-opening-model.ts.
// It packs the files with sharp, which Next.js brings with it, so the project does not list it.
// KEEP=<folder> also saves every frame as a PNG. FROM=<folder> packs saved frames again without drawing.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from '@playwright/test';
import sharp from 'sharp';

const published = fileURLToPath(new URL('../../site/public/practice-models', import.meta.url));
const [folder = published, frames = '16', samples = '2400', only] = process.argv.slice(2);
const size = { width: 560, height: 504 }, phone = { width: 360, height: 324 };
// In the order of SCENE in models.glsl: the height the camera looks at, and the zoom that gives the six an equal weight.
const models = [
  ['compass', 0.62, 1.09], ['web-page', 0.56, 1.06], ['database', 0.80, 1.03],
  ['layers', 0.68, 0.98], ['chip', 0.56, 1.09], ['laptop', 0.80, 1],
] as const;

const wholeCanvas = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
// Averages the samples, maps them to screen colours, and lays the shadow under the model: faint and wide, tight at the contact.
const develop = `#version 300 es
precision highp float;uniform sampler2D LIGHT,SHADE;uniform float N,M;uniform vec2 RES;out vec4 o;
vec3 tone(vec3 k){k=mix(k,.62+.365*(1.-exp(-(k-.62)/.365)),step(.62,k));return mix(12.92*k,1.055*pow(max(k,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,k));}
void main(){
  vec4 c=texelFetch(LIGHT,ivec2(gl_FragCoord.xy),0)/N;vec3 k=tone(c.rgb/max(c.a,1e-4));
  vec3 s=vec3(0);float w=0.;
  for(int y=-7;y<=7;y++)for(int x=-7;x<=7;x++){
    float g=exp(-float(x*x+y*y)/7.);w+=g;
    s+=g*texelFetch(SHADE,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),ivec2(RES)-1),0).rgb;}
  s=s/w/M;vec2 e=abs(gl_FragCoord.xy/RES-.5)*2.;float f=smoothstep(1.,.70,e.x)*smoothstep(1.,.80,e.y);
  vec3 lost=max(vec3(0),1.-s-.07)/.93*f;lost=f*(.20*lost+.52*smoothstep(.70,1.,lost)*lost);
  vec3 lit=1.-lost*vec3(.96,.90,.76);float a=1.-min(lit.x,min(lit.y,lit.z));
  vec4 shade=max(vec4(lit-(1.-a),a),0.);shade.rgb=min(shade.rgb,shade.a);
  float cover=c.a>.992?1.:c.a;o=vec4(k*cover,cover)+shade*(1.-cover);}`;

/** Runs in the browser page. Returns the frames, from closed to open, as PNG data URLs. */
async function drawModel({ light, wholeCanvas, develop, frames, samples, width, height }: {
  light: string; wholeCanvas: string; develop: string; frames: number; samples: number; width: number; height: number;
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
  const model = target(), shadow = target(), shadowSamples = Math.ceil(samples / 2);
  gl.viewport(0, 0, width, height);
  gl.blendFunc(gl.ONE, gl.ONE);

  const images: string[] = [];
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
        if (i % 4 === 3) { gl.finish(); await new Promise(done => window.setTimeout(done)); }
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
    if (gl.isContextLost()) throw new Error('Lost the GPU at frame ' + frame);
    images.push(canvas.toDataURL('image/png'));
  }
  return images;
}

/** Stacks the frames into one sheet. The shadow is stored a little coarser than the colour, which keeps the file small. */
async function sheet(images: Buffer[], { width, height }: typeof size) {
  const input = await Promise.all(images.map(image => sharp(image).resize(width, height).png().toBuffer()));
  return sharp({ create: { width, height: height * images.length, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(input.map((input, i) => ({ input, left: 0, top: i * height }))).png().toBuffer();
}

async function render(page: Page) {
  const source = readFileSync(new URL('./models.glsl', import.meta.url), 'utf8');
  for (const [scene, [name, centre, zoom]] of models.entries()) {
    if (only && only !== name) continue;
    const light = source.replace('precision highp float;', `precision highp float;\n#define SCENE ${scene}\n#define CY ${centre.toFixed(2)}\n#define ZOOM ${zoom.toFixed(2)}`);
    const saved = (folder: string, i: number) => `${folder}/${name}-${String(i).padStart(2, '0')}.png`;
    const { FROM, KEEP } = process.env;
    const images = FROM ? Array.from({ length: Number(frames) }, (_, i) => readFileSync(saved(FROM, i))) : (await page.evaluate(drawModel, { light, wholeCanvas, develop, frames: Number(frames), samples: Number(samples), ...size }))
      .map(url => Buffer.from(url.split(',')[1], 'base64'));
    if (KEEP) images.forEach((image, i) => writeFileSync(saved(KEEP, i), image));
    const files = [
      [name, await sharp(images[0]).webp({ quality: 96, smartSubsample: true, effort: 6 }).toBuffer()],
      [name + '-frames', await sharp(await sheet(images, size)).webp({ quality: 86, alphaQuality: 90, smartSubsample: true, effort: 6 }).toBuffer()],
      [name + '-frames-phone', await sharp(await sheet(images, phone)).webp({ quality: 86, alphaQuality: 90, smartSubsample: true, effort: 6 }).toBuffer()],
    ] as const;
    for (const [file, bytes] of files) {
      writeFileSync(`${folder}/${file}.webp`, bytes);
      console.log(file, Math.round(bytes.length / 1024) + ' KB');
    }
  }
}

if (only && !models.some(([name]) => name === only)) throw new Error('Unknown model: ' + only);
mkdirSync(folder, { recursive: true });
if (process.env.KEEP) mkdirSync(process.env.KEEP, { recursive: true });
const args = process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist'];
const browser = await chromium.launch({ channel: 'chromium', args });
try { await render(await browser.newPage()); } finally { await browser.close(); }

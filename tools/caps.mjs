// npm run caps: reads the graphics limits of this machine and browser, and which extensions are there.
// kit/05-ARCHITECTURE.md, The helper commands; kit/08-BUILD-ORDER.md, Phase 0, steps 4, 6 and 13.
// It writes out/work/caps/caps.json and prints short lines. Every number is read by code from the
// browser; nothing is drawn for anyone to look at.
//
//   npm run caps                  the headless shell, the browser every drawing tool uses
//   npm run caps -- --kind full   the full browser, run with no window
//   npm run caps -- --json        also prints the whole record
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { launchBrowser, openPage, readWebgl2, DRAW_FLAGS } from './lib/browser.mjs';
import { makeRecord, writeJson } from './lib/record.mjs';
import { capsSizes, capsLines, softwareDrawn } from './lib/caps-core.mjs';

const { flags } = readFlags();
const config = readConfig();
const kind = typeof flags.kind === 'string' ? flags.kind : 'shell';
const sizes = capsSizes(config);

// Runs in the page. For each size: a drawing buffer of that size is made, cleared to one known
// colour and read back at five places. Then which colour buffers can be drawn into.
function measureInPage(wanted) {
  const out = { buffers: [], renderTargets: {}, samplesByFormat: {}, precision: {}, anisotropyMax: null };
  const colour = [51, 102, 153, 255];
  for (const size of wanted) {
    const row = { name: size.name, asked: { width: size.width, height: size.height }, made: false, width: 0, height: 0, readBack: false, error: null };
    try {
      const canvas = document.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: true });
      if (!gl) throw new Error('no WebGL2 context');
      row.made = true;
      row.width = gl.drawingBufferWidth;
      row.height = gl.drawingBufferHeight;
      gl.viewport(0, 0, row.width, row.height);
      gl.clearColor(colour[0] / 255, colour[1] / 255, colour[2] / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const px = new Uint8Array(4);
      const places = [[0, 0], [row.width - 1, 0], [0, row.height - 1], [row.width - 1, row.height - 1], [row.width >> 1, row.height >> 1]];
      row.readBack = row.width === size.width && row.height === size.height && places.every(([x, y]) => {
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return px[0] === colour[0] && px[1] === colour[1] && px[2] === colour[2] && px[3] === colour[3];
      });
      row.glError = gl.getError();
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    } catch (e) {
      row.error = String(e && e.message ? e.message : e);
    }
    out.buffers.push(row);
  }

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) return out;
  const floatExt = gl.getExtension('EXT_color_buffer_float');
  const halfExt = gl.getExtension('EXT_color_buffer_half_float');
  out.floatExtensions = {
    EXT_color_buffer_float: Boolean(floatExt),
    EXT_color_buffer_half_float: Boolean(halfExt),
    OES_texture_float_linear: Boolean(gl.getExtension('OES_texture_float_linear')),
    EXT_float_blend: Boolean(gl.getExtension('EXT_float_blend')),
  };
  const formats = { RGBA8: gl.RGBA8, SRGB8_ALPHA8: gl.SRGB8_ALPHA8, RGBA16F: gl.RGBA16F, RGBA32F: gl.RGBA32F, R11F_G11F_B10F: gl.R11F_G11F_B10F, RG16F: gl.RG16F, R16F: gl.R16F, R32F: gl.R32F };
  for (const [name, format] of Object.entries(formats)) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, 4, 4);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    out.renderTargets[name] = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    const samples = gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES);
    out.samplesByFormat[name] = samples ? Array.from(samples) : [];
  }
  while (gl.getError() !== gl.NO_ERROR) { /* the formats that cannot be made leave an error behind; it is read off here */ }
  for (const [shader, type] of [['vertex', gl.VERTEX_SHADER], ['fragment', gl.FRAGMENT_SHADER]]) {
    const f = gl.getShaderPrecisionFormat(type, gl.HIGH_FLOAT);
    const i = gl.getShaderPrecisionFormat(type, gl.HIGH_INT);
    out.precision[shader] = { highFloatBits: f.precision, highFloatRange: [f.rangeMin, f.rangeMax], highIntRange: [i.rangeMin, i.rangeMax] };
  }
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) out.anisotropyMax = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
  out.depthBits = gl.getParameter(gl.DEPTH_BITS);
  out.maxUniformBufferBindings = gl.getParameter(gl.MAX_UNIFORM_BUFFER_BINDINGS);
  out.maxVertexAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
  out.maxVaryingVectors = gl.getParameter(gl.MAX_VARYING_VECTORS);
  out.maxElementIndex = gl.getParameter(gl.MAX_ELEMENT_INDEX);
  out.aliasedPointSizeRange = Array.from(gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE));
  out.aliasedLineWidthRange = Array.from(gl.getParameter(gl.ALIASED_LINE_WIDTH_RANGE));
  return out;
}

let launched;
let exitCode = 0;
try {
  launched = await launchBrowser({ kind });
  const { page } = await openPage(launched.browser, { width: 640, height: 360 });
  await page.goto('about:blank');
  const webgl2 = await readWebgl2(page);
  const measured = webgl2 ? await page.evaluate(measureInPage, sizes) : null;
  const record = makeRecord('caps', {
    browser: {
      name: 'Chromium',
      version: launched.browser.version(),
      playwrightBuild: launched.build,
      kind: launched.kind,
      executablePath: launched.executablePath,
      flags: [...DRAW_FLAGS],
    },
    webgl2: webgl2 ? { there: true, softwareDrawn: softwareDrawn(webgl2.renderer), ...webgl2, extensionCount: webgl2.extensions.length } : { there: false },
    measured,
  });
  const file = writeJson(rootPath('out', 'work', 'caps', kind === 'shell' ? 'caps.json' : `caps-${kind}.json`), record);
  for (const line of capsLines(record)) console.log(line);
  console.log(`Written: ${file.replace(`${rootPath()}/`, '')}`);
  if (flags.json) console.log(JSON.stringify(record, null, 2));
  if (!webgl2 || !measured || measured.buffers.some((b) => !b.readBack)) exitCode = 1;
} catch (error) {
  console.error(`caps: fail. ${error && error.message ? error.message : error}`);
  exitCode = 1;
} finally {
  if (launched) await launched.browser.close();
}
process.exit(exitCode);

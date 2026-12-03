// The parts of `npm run caps` that need no browser: which sizes it tries, and the lines it prints.
export const FINAL_SIZES = Object.freeze({ '4K': { width: 3840, height: 2160 }, '1080p': { width: 1920, height: 1080 } });

/** The sizes film.finalResolution allows. "4K only" gives 3840x2160; an answer that names both gives both. */
export function finalSizes(finalResolution) {
  const text = String(finalResolution || '');
  const both = /both/i.test(text);
  const sizes = [];
  if (both || /4K/i.test(text)) sizes.push({ name: 'final 4K', ...FINAL_SIZES['4K'] });
  if (both || /1080/.test(text)) sizes.push({ name: 'final 1080p', ...FINAL_SIZES['1080p'] });
  return sizes;
}

/** Every drawing-buffer size the build draws at: the preview, the scene still, and the final sizes. */
export function capsSizes(config) {
  const sizes = [
    { name: 'preview', width: config.formats.preview.width, height: config.formats.preview.height },
    { name: 'scene still', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height },
    ...finalSizes(config.film.finalResolution),
  ];
  // 4K is always tried: it is the largest buffer any plan of this build asks for.
  if (!sizes.some((s) => s.width === 3840 && s.height === 2160)) sizes.push({ name: '4K', ...FINAL_SIZES['4K'] });
  return sizes;
}

export function softwareDrawn(renderer) {
  return /swiftshader|llvmpipe|software|softpipe/i.test(String(renderer || ''));
}

/** The short lines for the screen. */
export function capsLines(record) {
  const lines = [];
  const b = record.browser;
  lines.push(`Browser: ${b.name} ${b.version} (Playwright build ${b.playwrightBuild}, ${b.kind === 'shell' ? 'the headless shell' : 'the full browser, no window'}).`);
  const m = record.machine;
  lines.push(`Machine: ${m.cpus} CPUs, ${m.memoryMb} MB of memory, node ${m.node}, ${m.platform}.`);
  const w = record.webgl2;
  if (!w || !w.there) {
    lines.push('WebGL2: not there. fail');
    return lines;
  }
  lines.push(`WebGL2: there, ${w.softwareDrawn ? 'drawn in software' : 'drawn by a graphics card'}. Renderer: ${w.renderer}`);
  lines.push(`Version: ${w.version}; shading language: ${w.shadingLanguage}.`);
  lines.push(`Largest texture ${w.maxTextureSize}, 3D texture ${w.max3dTextureSize}, cube map ${w.maxCubeMapSize}, renderbuffer ${w.maxRenderbufferSize}, viewport ${w.maxViewportDims.join('x')}, array layers ${w.maxArrayTextureLayers}.`);
  lines.push(`Samples at most ${w.maxSamples}; draw buffers ${w.maxDrawBuffers}; colour attachments ${w.maxColorAttachments}; texture units ${w.maxTextureUnits}; uniform vectors ${w.maxVertexUniformVectors} (vertex), ${w.maxFragmentUniformVectors} (fragment).`);
  const x = record.measured;
  if (x) {
    const f = x.floatExtensions || {};
    const yes = (v) => (v ? 'yes' : 'no');
    lines.push(`Colour buffers: float ${yes(f.EXT_color_buffer_float)} (RGBA32F drawn into: ${yes(x.renderTargets.RGBA32F)}), half float ${yes(x.renderTargets.RGBA16F)} (extension of its own: ${yes(f.EXT_color_buffer_half_float)}), float textures filtered ${yes(f.OES_texture_float_linear)}, float blending ${yes(f.EXT_float_blend)}.`);
    lines.push(`Samples a format: RGBA8 ${(x.samplesByFormat.RGBA8 || []).join(',') || 'none'}; RGBA16F ${(x.samplesByFormat.RGBA16F || []).join(',') || 'none'}. Anisotropy at most ${x.anisotropyMax ?? 'none'}. Fragment high float: ${x.precision.fragment ? x.precision.fragment.highFloatBits : '?'} bits.`);
    for (const row of x.buffers) {
      const asked = `${row.asked.width}x${row.asked.height}`;
      const why = row.error ? row.error : `made ${row.made}, got ${row.width}x${row.height}`;
      lines.push(`Drawing buffer, ${row.name}, ${asked}: ${row.readBack ? 'made, cleared and read back right. pass' : `fail (${why})`}`);
    }
  }
  lines.push(`Extensions (${w.extensions.length}): ${w.extensions.join(' ')}`);
  return lines;
}

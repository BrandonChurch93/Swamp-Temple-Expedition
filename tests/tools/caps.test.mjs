import { describe, expect, it } from 'vitest';
import { capsLines, capsSizes, finalSizes, softwareDrawn } from '../../tools/lib/caps-core.mjs';
import { readConfig } from '../../tools/lib/config.mjs';

describe('caps', () => {
  it('reads the final sizes from the words of film.finalResolution', () => {
    expect(finalSizes('4K only')).toEqual([{ name: 'final 4K', width: 3840, height: 2160 }]);
    expect(finalSizes('1080p only')).toEqual([{ name: 'final 1080p', width: 1920, height: 1080 }]);
    expect(finalSizes('Both').map((s) => s.width)).toEqual([3840, 1920]);
    expect(finalSizes('Ask before final render')).toEqual([]);
  });

  it('tries the preview, the scene still and 4K with the config as it stands', () => {
    const sizes = capsSizes(readConfig());
    expect(sizes.map((s) => `${s.width}x${s.height}`)).toEqual(['1280x720', '2720x1530', '3840x2160']);
  });

  it('always tries 4K, whatever the final size reads', () => {
    const config = { formats: { preview: { width: 1280, height: 720 }, sceneStill: { width: 2720, height: 1530 } }, film: { finalResolution: '1080p only' } };
    expect(capsSizes(config).some((s) => s.width === 3840 && s.height === 2160)).toBe(true);
  });

  it('knows software drawing by the renderer string', () => {
    expect(softwareDrawn('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)')).toBe(true);
    expect(softwareDrawn('ANGLE (NVIDIA, NVIDIA GeForce RTX 5080 Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe(false);
  });

  it('says fail in plain words when WebGL2 is not there, and never pass', () => {
    const lines = capsLines({ browser: { name: 'Chromium', version: '1', playwrightBuild: 1, kind: 'shell' }, machine: { cpus: 1, memoryMb: 1, node: 'v20', platform: 'linux' }, webgl2: { there: false } });
    expect(lines.at(-1)).toMatch(/not there\. fail/);
    expect(lines.join('\n')).not.toMatch(/pass/);
  });
});

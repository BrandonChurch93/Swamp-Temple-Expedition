// What the look sample's stills are made from. The build of the look's page fills this in
// (tests/world/look-page/vite.config.ts, lookSampleFacts): it reads config/showcase.json, the look file it
// names and world/layout.json by code. Read outside that build, the file holds nothing and says so.
export interface LookSampleFacts {
  look: unknown;
  /** The table of the sample unit's built models (public/models/, models.json), or null while there is none. */
  models: { unit: string; parts: { part: string; piece?: string; file: string }[]; maps: Record<string, { normal: string; tileM: number[] }> } | null;
  lightGroups: string[];
  areaIds: string[];
  directionToSun: [number, number, number];
  waterY: number;
  covers: { min: [number, number, number]; max: [number, number, number] };
  /** The outside's areas with their solids, as world/layout.json has them: what the shore of the water is read from. */
  shoreLayout: unknown;
  /** The box that every area of world/layout.json fills. */
  around: { min: [number, number, number]; max: [number, number, number] };
  sampleUnit: string;
  views: Record<string, { unit: string; area: string; beside: string; camera: { p: [number, number, number]; lookAt: [number, number, number]; heightDegrees: number }; size: [number, number] }>;
}

export const facts: LookSampleFacts = new Proxy({} as LookSampleFacts, {
  get() {
    throw new Error('The facts of the look sample are filled in by the build of the look\'s page (tests/world/look-page/vite.config.ts).');
  },
});

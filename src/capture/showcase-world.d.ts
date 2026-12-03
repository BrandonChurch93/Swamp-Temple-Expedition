declare module 'virtual:showcase-world' {
  /** What the one state is made from (vite.config.ts, showcaseWorld): the folders' cut of the config, and the world files and the cues whole. */
  export const sources: import('../walk/sources.ts').WalkSources;
  /** The object of the file `look.file` of the config names (the look's numbers, the quality team's), or null while that file is not there. */
  export const lookFile: unknown | null;
  /** The paths of the config the cut was made from. */
  export const configPaths: string[];
  /** The cameras of the judged views, as world/layout.json carries them (src/build/view-cameras.ts). */
  export const viewCameras: import('../core/view-camera.ts').ViewCameras;
}

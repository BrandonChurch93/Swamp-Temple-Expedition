declare module 'virtual:showcase-world' {
  /** What the one state is made from (vite.config.ts, showcaseWorld): the folders' cut of the config, and the world files and the cues whole. */
  export const sources: import('../walk/sources.ts').WalkSources;
  /** The paths of the config the cut was made from. */
  export const configPaths: string[];
}

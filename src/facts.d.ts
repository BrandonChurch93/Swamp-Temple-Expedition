declare module 'virtual:showcase-facts' {
  export const rawConfig: unknown;
  export const facts: import('./core/config.ts').ConfigFacts;
  export const build: {
    commit: string | null;
    dirty: boolean | null;
    versions: { app: string; three: string; iwsdk: string; vite: string; typescript: string };
  };
}

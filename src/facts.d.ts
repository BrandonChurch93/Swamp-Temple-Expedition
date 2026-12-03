declare module 'virtual:showcase-facts' {
  export const page: import('./core/page-config.ts').PageData;
  export const build: {
    commit: string | null;
    dirty: boolean | null;
    configSha256: string;
    versions: { app: string; three: string; vite: string; typescript: string };
    installedNotInPage: Record<string, string>;
  };
}

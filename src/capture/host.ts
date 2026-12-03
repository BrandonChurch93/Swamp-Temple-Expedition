// Where the page stands, as far as the page itself can read it (the lead's mend 2, Dec 2, 2026):
// whether it is the top page or inside a frame, and whether the browser feature that a headset session
// needs (host.xrCheck of the config) is allowed to it. Both are read, never guessed: where a browser
// gives a page no way to ask, the answer is "unknown", with the reason. No headset session is started
// and none is asked for. Pure: the window and the document are handed in.

/** The part of a browser's policy object that is read here (document.permissionsPolicy or document.featurePolicy). */
export interface PolicyLike {
  allowsFeature?: (feature: string) => unknown;
  features?: () => unknown;
}

export interface HostEnv {
  /** window.self and window.top. */
  self: unknown;
  top: unknown;
  document: { permissionsPolicy?: PolicyLike | null; featurePolicy?: PolicyLike | null };
}

export interface HostFacts {
  /** True where the page is the top page; false where it stands inside a frame. */
  topPage: boolean;
  xr: {
    /** The name of the feature asked about (host.xrCheck). */
    feature: string;
    /** True or false as the browser answered; null where it could not be read. */
    allowed: boolean | null;
    /** The answer in words: allowed, not allowed, or unknown and why; with where it was read. */
    says: string;
  };
}

/** Reads the two facts from a window and its document. */
export function readHost(env: HostEnv, feature: string): HostFacts {
  const topPage = env.top === env.self;
  const unknown = (why: string): HostFacts => ({ topPage, xr: { feature, allowed: null, says: `unknown: ${why}` } });

  const found: [string, PolicyLike | null | undefined][] = [
    ['document.permissionsPolicy', env.document.permissionsPolicy],
    ['document.featurePolicy', env.document.featurePolicy],
  ];
  const hit = found.find(([, policy]) => policy !== null && policy !== undefined && typeof policy.allowsFeature === 'function');
  if (!hit) return unknown('this browser gives a page no way to ask (it has neither document.permissionsPolicy nor document.featurePolicy with allowsFeature)');
  const [where, policy] = hit;

  // A browser that does not know the feature answers "not allowed" for a name it has never heard of:
  // that would be an answer about the name, not about the page, so it is told apart first.
  if (typeof policy!.features === 'function') {
    let known: unknown;
    try {
      known = policy!.features();
    } catch {
      known = null;
    }
    if (Array.isArray(known) && !known.includes(feature)) return unknown(`this browser does not list the feature in ${where}.features(), so it has no answer about it`);
  }

  let answer: unknown;
  try {
    answer = policy!.allowsFeature!(feature);
  } catch (e) {
    return unknown(`${where}.allowsFeature failed (${e instanceof Error ? e.message : String(e)})`);
  }
  if (answer === true) return { topPage, xr: { feature, allowed: true, says: `allowed (read from ${where}.allowsFeature)` } };
  if (answer === false) return { topPage, xr: { feature, allowed: false, says: `not allowed (read from ${where}.allowsFeature)` } };
  return unknown(`${where}.allowsFeature answered neither true nor false`);
}

/** The two lines of the probe's text. */
export function hostLines(host: HostFacts): string[] {
  return [
    `top page: ${host.topPage ? 'yes (not inside a frame)' : 'no (inside a frame)'}`,
    `${host.xr.feature} allowed to the page: ${host.xr.says}`,
  ];
}

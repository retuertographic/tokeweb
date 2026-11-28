/**
 * Path prefix the site is served under (e.g. "/tokeweb" on GitHub Pages project sites,
 * "" on a custom domain). Set at build time through NEXT_PUBLIC_BASE_PATH.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a public-folder path ("/sites/...") with the base path. */
export const asset = (path: string) => `${BASE_PATH}${path}`;

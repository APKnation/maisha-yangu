/** Gateway address. Set `globalThis.POCKET_API_URL` to override at runtime. */
export const API_URL: string =
  (globalThis as { POCKET_API_URL?: string }).POCKET_API_URL ?? 'http://localhost:3000';

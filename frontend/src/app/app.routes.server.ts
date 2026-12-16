import { RenderMode, ServerRoute } from '@angular/ssr';

/** The session lives in localStorage, so guarded pages can only render in the browser. */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Client }];

import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type NavMsg =
  | { type?: "HWM_NAVIGATE"; path?: string; replace?: boolean }
  // tolerate legacy messages that only send { path }
  | { path?: string; replace?: boolean };

interface Opts {
  eventType?: string; // default: 'HWM_NAVIGATE'
  readyType?: string; // default: 'HWM_READY'
  allowedOrigins?: string[]; // default: [VITE_PARENT_ORIGIN, document.referrer.origin]
}

export function useParentRouteListener(opts: Opts = {}) {
  const navigate = useNavigate();
  const location = useLocation();

  const { eventType = "HWM_NAVIGATE", readyType = "HWM_READY" } = opts;

  const allowed = useMemo(() => {
    const env = (import.meta as any).env?.VITE_PARENT_ORIGIN as
      | string
      | undefined;
    let ref: string | undefined;
    try {
      ref = new URL(document.referrer).origin;
    } catch {}
    return [env, ref].filter(Boolean) as string[];
  }, []);

  // normalize whatever comes from parent into an app-relative path
  const normalizePath = (raw?: string) => {
    if (!raw) return "/";
    // remove full origin if they accidentally sent one
    try {
      const u = new URL(raw, window.location.origin);
      if (u.origin !== window.location.origin)
        raw = u.pathname + u.search + u.hash;
    } catch {}
    // strip potential basename if they included it
    const base = "/addons/hwm";
    if (raw.startsWith(base)) raw = raw.slice(base.length);
    // accept hash-style ('#/promoters') just in case
    if (raw.startsWith("#/")) raw = raw.slice(1); // => '/promoters'
    // ensure leading slash
    if (!raw.startsWith("/")) raw = "/" + raw;
    return raw;
  };

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      // origin guard
      const ok =
        allowed.length === 0 ||
        allowed.includes(ev.origin) ||
        ev.origin === "null"; // dev/file:// fallback
      if (!ok) return;

      const data = ev.data as NavMsg;
      const isOurType = (data as any).type
        ? (data as any).type === eventType
        : true;
      if (!isOurType || typeof data.path !== "string") return;

      const next = normalizePath(data.path);
      const here = location.pathname + location.search + location.hash;
      if (data.replace) navigate(next, { replace: true });
      else if (here !== next) navigate(next);
    };

    window.addEventListener("message", onMessage);

    // ping parent so it knows we can receive navigation
    try {
      const target = allowed[0] || "*";
      window.parent?.postMessage({ type: readyType }, target);
    } catch {}

    return () => window.removeEventListener("message", onMessage);
  }, [allowed, eventType, readyType, location, navigate]);
}

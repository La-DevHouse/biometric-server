"use client";

// Barra fina arriba de la pantalla mientras se cambia de página: el servidor está
// lejos (Nuremberg, ~190 ms por viaje) y, sin aviso, el clic parecía no hacer nada.
// Arranca con cualquier clic en un enlace interno (los <Link> del panel) o con
// startNavigationProgress() antes de un router.push/replace (filtros, buscador), y
// termina cuando cambia la URL. app/admin/loading.tsx muestra además el esqueleto
// de la página que viene.
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

const START = "alco:navigation-start";
/** Navegaciones que ya tienen la página precargada no llegan a mostrar la barra. */
const SHOW_AFTER_MS = 120;
/** Si la URL nunca cambia (navegación cancelada o a la misma página), se apaga sola. */
const GIVE_UP_MS = 20_000;

function isSamePage(href: string): boolean {
  const url = new URL(href, window.location.href);
  return url.pathname === window.location.pathname && url.search === window.location.search;
}

/** Llamar justo antes de un router.push/replace. Sin destino, arranca igual. */
export function startNavigationProgress(href?: string): void {
  if (typeof window === "undefined") return;
  if (href && isSamePage(href)) return;
  window.dispatchEvent(new Event(START));
}

/** ¿Este clic lo va a resolver el router de Next en esta misma pestaña? */
function internalLinkFrom(e: MouseEvent): HTMLAnchorElement | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.("a");
  if (!a || !a.href || a.hasAttribute("download")) return null;
  if (a.target && a.target !== "_self") return null;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  // Rutas de descarga (/api/...) no cambian de página.
  if (url.pathname.startsWith("/api/")) return null;
  // Un ancla de la misma página (#bajas) no navega.
  if (isSamePage(a.href)) return null;
  return a;
}

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const timers = useRef<number[]>([]);
  const active = useRef(false);

  function clearTimers() {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  }

  function finish() {
    clearTimers();
    if (!active.current) return;
    active.current = false;
    setPhase((p) => {
      if (p !== "loading") return "idle";
      timers.current.push(window.setTimeout(() => setPhase("idle"), 400));
      return "done";
    });
  }

  useEffect(() => {
    function start() {
      clearTimers();
      active.current = true;
      timers.current.push(window.setTimeout(() => active.current && setPhase("loading"), SHOW_AFTER_MS));
      timers.current.push(window.setTimeout(finish, GIVE_UP_MS));
    }
    function onClick(e: MouseEvent) {
      if (internalLinkFrom(e)) start();
    }
    window.addEventListener(START, start);
    // Captura: se ve el clic antes de que <Link> haga preventDefault.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(START, start);
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
    // finish/clearTimers solo tocan refs y setState: estables a efectos prácticos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Llegó la página nueva.
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  if (phase === "idle") return null;
  return (
    <div
      role="progressbar"
      aria-label="Cargando la página"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
    >
      <div
        className={
          phase === "loading"
            ? "nav-progress-loading h-full origin-left bg-accent"
            : "h-full origin-left bg-accent opacity-0 transition-opacity duration-300 delay-100"
        }
      />
    </div>
  );
}

export function NavigationProgress() {
  // useSearchParams exige un Suspense alrededor.
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}

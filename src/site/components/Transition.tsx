import { createContext, forwardRef, useCallback, useContext, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router-dom";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@site/lib/capabilities";
import { useLenis } from "@site/lib/SmoothScroll";

type Go = (to: string, state?: unknown) => void;
const Ctx = createContext<Go>(() => {});

/** Two-panel curtain (ink + brand yellow) that covers the page between routes. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const lenis = useLenis();
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const trip = useRef(0);

  const scrollTo = useCallback(
    (hash: string | undefined, immediate: boolean) => {
      const el = hash ? document.getElementById(hash) : null;
      if (lenis) {
        lenis.resize(); // a page that has just appeared is longer than the one Lenis measured
        // 90px for the header, minus the room the element already asks for
        const room = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
        lenis.scrollTo(el ?? 0, { immediate, offset: el ? Math.min(0, room - 90) : 0, force: true });
      }
      else if (el) el.scrollIntoView();
      else window.scrollTo(0, 0);
    },
    [lenis],
  );

  /** After a page change: the top, then the section asked for as soon as the page has loaded. */
  const arrive = useCallback(
    (hash: string | undefined) => {
      const mine = ++trip.current;
      const until = performance.now() + 8000;
      scrollTo(undefined, true);
      const look = () => {
        if (!hash || mine !== trip.current) return;
        if (document.getElementById(hash)) scrollTo(hash, true);
        else if (performance.now() < until) requestAnimationFrame(look);
      };
      look();
    },
    [scrollTo],
  );

  const go = useCallback<Go>(
    (to, state) => {
      const [path, hash] = to.split("#");
      if (path === location.pathname || path === "") {
        scrollTo(hash, false);
        if (hash) history.replaceState(history.state, "", to);
        return;
      }
      const finish = () => {
        navigate(to, { state });
        requestAnimationFrame(() => {
          arrive(hash);
          document.getElementById("main")?.focus({ preventScroll: true });
        });
      };
      const panels = curtain.current?.children;
      if (prefersReducedMotion() || !panels) return finish();
      if (busy.current) return;
      busy.current = true;
      gsap
        .timeline({ onComplete: () => void (busy.current = false) })
        .set(panels, { transformOrigin: "bottom" })
        .to(panels, { scaleY: 1, duration: 0.55, ease: "expo.inOut", stagger: 0.06 })
        .add(finish)
        .set(panels, { transformOrigin: "top" }, "+=0.08")
        .to(panels, { scaleY: 0, duration: 0.65, ease: "expo.inOut", stagger: -0.06 });
    },
    [location.pathname, navigate, scrollTo, arrive],
  );

  return (
    <Ctx.Provider value={go}>
      {children}
      <div className="curtain" ref={curtain} aria-hidden="true">
        <i />
        <i />
      </div>
    </Ctx.Provider>
  );
}

export const usePageTransition = () => useContext(Ctx);

/** Internal link that plays the page transition. Modifier-clicks behave natively. */
export const TLink = forwardRef<HTMLAnchorElement, LinkProps & { to: string }>(function TLink({ to, state, onClick, ...rest }, ref) {
  const go = usePageTransition();
  return (
    <Link
      ref={ref}
      to={to}
      state={state}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(to, state);
      }}
      {...rest}
    />
  );
});

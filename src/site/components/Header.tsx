import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { brand } from "@site/config/brand";
import { business } from "@site/content/site";
import { TLink } from "./Transition";
import { Arrow, WhatsApp } from "./Icons";
import { useLenis } from "@site/lib/SmoothScroll";
import { ThemeToggle } from "./ThemeToggle";
import { BrandLogo } from "./BrandLogo";

export const nav = [
  { to: "/services", label: "Services" },
  { to: "/ia-automatisation", label: "IA & Automatisation" },
  { to: "/realisations", label: "Réalisations" },
  { to: "/agence", label: "Agence" },
  { to: "/tarifs", label: "Tarifs" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
];

const DARK_TOP = ["/ia-automatisation"];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { pathname } = useLocation();
  const lenis = useLenis();
  const menuRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  // Lets sticky sub-navs (the /services category bar) sit under the header, or at the top when it hides.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-header-hidden", hidden && !open);
  }, [hidden, open]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // near the top the header is always visible (jumps to top, Home key, smooth-scroll end);
      // big programmatic jumps (restored scroll, anchors) do not hide it
      setHidden((h) => (y < 120 ? false : y > 400 && y > last + 2 && y - last < 300 ? true : y < last - 2 ? false : h));
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (open) {
      lenis?.stop();
      menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    } else lenis?.start();
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
      if (e.key === "Tab" && menuRef.current && burgerRef.current) {
        const toggle = document.querySelector<HTMLElement>(".header .theme-toggle");
        const f = [...(toggle ? [toggle] : []), burgerRef.current, ...menuRef.current.querySelectorAll<HTMLElement>("a")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  // Pages whose first section is dark: header switches to light-on-dark at the top.
  const onDark = !scrolled && !open && DARK_TOP.includes(pathname);
  const isCurrent = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to)) ? ("page" as const) : undefined;

  return (
    <>
      <header className={`header${scrolled ? " is-scrolled" : ""}${hidden && !open ? " is-hidden" : ""}${onDark ? " on-dark" : ""}`}>
        <div className="container header__inner">
          <TLink to="/" className="header__logo" aria-label={`${brand.name} — accueil`}>
            <BrandLogo />
          </TLink>
          <nav className="nav" aria-label="Navigation principale">
            <ul role="list">
              {nav.map((n) => (
                <li key={n.to}>
                  <TLink to={n.to} aria-current={isCurrent(n.to)}>
                    {n.label}
                  </TLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header__actions">
            <ThemeToggle />
            {pathname !== "/devis" && (
              <TLink to="/devis" className="btn header__cta">
                <span>
                  Démarrer<span className="header__cta-more"> mon projet</span>
                </span>
                <Arrow />
              </TLink>
            )}
            <button
              ref={burgerRef}
              className="burger"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <div id="menu" ref={menuRef} className={`menu${open ? " is-open" : ""}`} aria-hidden={!open} {...(!open ? { inert: "" } : {})}>
        <div className="menu__inner">
          <p className="menu__label">Navigation</p>
          <nav aria-label="Menu mobile">
            <ul role="list" className="menu__list">
              {[{ to: "/", label: "Accueil" }, ...nav].map((n, i) => {
                const current = isCurrent(n.to);
                return (
                  <li key={n.to} style={{ "--i": i } as React.CSSProperties}>
                    <TLink to={n.to} className={`menu__link${current ? " is-current" : ""}`} aria-current={current}>
                      <span className="menu__num">{String(i + 1).padStart(2, "0")}</span>
                      <span className="menu__text">{n.label}</span>
                      <span className="menu__arrow" aria-hidden="true">
                        <Arrow />
                      </span>
                    </TLink>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="menu__actions">
            <TLink to="/devis" className="btn btn--yellow btn--lg menu__cta">
              Démarrer mon projet <Arrow />
            </TLink>
            <a href={business.whatsappQuote} target="_blank" rel="noopener noreferrer" className="menu__wa" aria-label="WhatsApp">
              <WhatsApp size={22} />
            </a>
          </div>
          <div className="menu__foot">
            <div>
              <p className="menu__label">Contact</p>
              <a href={`mailto:${business.email}`}>{business.email}</a>
              <a href={`tel:${business.phones[0].tel}`}>{business.phones[0].display}</a>
            </div>
            <div>
              <p className="menu__label">Suivez-nous</p>
              <a href={business.instagram.url} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <span>
                {business.city}, {business.country}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

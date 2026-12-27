import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { SmoothScroll } from "@site/lib/SmoothScroll";
import { TransitionProvider } from "@site/components/Transition";
import { Header } from "@site/components/Header";
import { Footer } from "@site/components/Footer";
import { WhatsAppFab } from "@site/components/Blocks";
import { Intro } from "@site/components/Intro";
import Home from "@site/pages/Home";
import { organizationLd, useJsonLd, websiteLd } from "@site/lib/schema";

const Services = lazy(() => import("@site/pages/Services"));
const Ai = lazy(() => import("@site/pages/Ai"));
const Portfolio = lazy(() => import("@site/pages/Portfolio"));
const About = lazy(() => import("@site/pages/About"));
const Pricing = lazy(() => import("@site/pages/Pricing"));
const Quote = lazy(() => import("@site/pages/Quote"));
const Apercu = lazy(() => import("@site/pages/Apercu"));
const Contact = lazy(() => import("@site/pages/Contact"));
const Blog = lazy(() => import("@site/pages/Blog"));
const BlogPost = lazy(() => import("@site/pages/BlogPost"));
const Reviews = lazy(() => import("@site/pages/Reviews"));
const LeaveReview = lazy(() => import("@site/pages/LeaveReview"));
const Privacy = lazy(() => import("@site/pages/Legal").then((m) => ({ default: m.Privacy })));
const LegalNotice = lazy(() => import("@site/pages/Legal").then((m) => ({ default: m.LegalNotice })));
const NotFound = lazy(() => import("@site/pages/NotFound"));

function Layout() {
  useJsonLd("site", [organizationLd, websiteLd]);
  return (
    <TransitionProvider>
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
      <Header />
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <Suspense fallback={<div data-suspense style={{ minHeight: "100vh" }} />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFab />
      <Intro />
    </TransitionProvider>
  );
}

/** Every page of the site. The router around it differs in the browser and while prerendering. */
export function SiteRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="ia-automatisation" element={<Ai />} />
        <Route path="realisations" element={<Portfolio />} />
        <Route path="realisations/:slug" element={<Navigate to="/realisations" replace />} />
        <Route path="agence" element={<About />} />
        <Route path="tarifs" element={<Pricing />} />
        <Route path="devis" element={<Quote />} />
        <Route path="apercu" element={<Apercu />} />
        <Route path="contact" element={<Contact />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="avis" element={<Reviews />} />
        <Route path="votre-avis" element={<LeaveReview />} />
        <Route path="confidentialite" element={<Privacy />} />
        <Route path="mentions-legales" element={<LegalNotice />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <SmoothScroll>
      <BrowserRouter>
        <SiteRoutes />
      </BrowserRouter>
    </SmoothScroll>
  );
}

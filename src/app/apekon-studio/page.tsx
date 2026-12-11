import type { Metadata } from "next";
import Hero from "@/components/studio/Hero";
import Overview from "@/components/studio/Overview";
import Workflow from "@/components/studio/Workflow";
import Local from "@/components/studio/Local";
import Access from "@/components/studio/Access";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Apekon Studio | Apekon",
  description: "Apekon Studio is a product rendering app: import CAD and 3D models, assign materials, set up light and cameras, and render consistent product images.",
};

// Page composition only (shared file: owned by nobody). The <main> attributes are the original's:
// the runtime reads data-barba-namespace, data-scroll-loop*, data-nav-section and data-rhythm from it.
export default function Page() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-barba="container"
      data-barba-namespace="studio"
      data-nav-section="products"
      data-scroll-loop=""
      data-scroll-loop-next="/tamplo"
      data-scroll-loop-prev="/writerspec"
      className="barba-container"
    >
      <Hero />
      <Overview />
      <Workflow />
      <Local />
      <Access />
      <div className="footer-gap" aria-hidden="true"></div>
      <Footer />
    </main>
  );
}

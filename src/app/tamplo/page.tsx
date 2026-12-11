import type { Metadata } from "next";
import Hero from "@/components/tamplo/Hero";
import Overview from "@/components/tamplo/Overview";
import Iot from "@/components/tamplo/Iot";
import Bci from "@/components/tamplo/Bci";
import Access from "@/components/tamplo/Access";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Tamplo.io | Apekon",
  description: "Tamplo.io is Apekon's family of cloud platforms for connected devices and brain-computer interfaces: Tamplo.io IoT and Tamplo.io BCI, both in beta.",
};

// Page composition only (shared file: owned by nobody). The <main> attributes are the original's:
// the runtime reads data-barba-namespace, data-scroll-loop*, data-nav-section and data-rhythm from it.
export default function Page() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-barba="container"
      data-barba-namespace="tamplo"
      data-nav-section="products"
      data-scroll-loop=""
      data-scroll-loop-next="/writerspec"
      data-scroll-loop-prev="/apekon-studio"
      className="barba-container"
    >
      <Hero />
      <Overview />
      <Iot />
      <Bci />
      <Access />
      <div className="footer-gap" aria-hidden="true"></div>
      <Footer />
    </main>
  );
}

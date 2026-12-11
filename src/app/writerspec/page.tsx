import type { Metadata } from "next";
import Hero from "@/components/writerspec/Hero";
import Overview from "@/components/writerspec/Overview";
import Process from "@/components/writerspec/Process";
import Principles from "@/components/writerspec/Principles";
import Access from "@/components/writerspec/Access";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "WriterSpec | Apekon",
  description: "WriterSpec is Apekon's research into writing style: it learns how an author writes from their past work and turns it into a skill that writes in their voice.",
};

// Page composition only (shared file: owned by nobody). The <main> attributes are the original's:
// the runtime reads data-barba-namespace, data-scroll-loop*, data-nav-section and data-rhythm from it.
export default function Page() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-barba="container"
      data-barba-namespace="writerspec"
      data-nav-section="products"
      data-scroll-loop=""
      data-scroll-loop-next="/apekon-studio"
      data-scroll-loop-prev="/tamplo"
      className="barba-container"
    >
      <Hero />
      <Overview />
      <Process />
      <Principles />
      <Access />
      <div className="footer-gap" aria-hidden="true"></div>
      <Footer />
    </main>
  );
}

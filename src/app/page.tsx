import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import StudioDescription from "@/components/home/StudioDescription";
import About from "@/components/home/About";
import Services from "@/components/home/Services";
import Products from "@/components/home/Products";
import Industries from "@/components/home/Industries";
import Founder from "@/components/home/Founder";
import PreFooterSpacer from "@/components/home/PreFooterSpacer";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Apekon | Digital Product Strategy & Engineering",
  description: "We turn ambitious ideas into digital products. From AI to product visualization, we bring strategy, engineering and research together to move businesses forward.",
};

// Page composition only (shared file: owned by nobody). The <main> attributes are the original's:
// the runtime reads data-barba-namespace, data-scroll-loop*, data-nav-section and data-rhythm from it.
export default function Page() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-barba="container"
      data-barba-namespace="home"
      data-rhythm="compact"
      data-scroll-loop=""
      className="barba-container barba-container--fade"
    >
      <Hero />
      <StudioDescription />
      <About />
      <Services />
      <Products />
      <Industries />
      <Founder />
      <PreFooterSpacer />
      <Footer />
    </main>
  );
}

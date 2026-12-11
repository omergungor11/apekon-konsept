import type { Metadata } from "next";
import TermsOfUse from "@/components/legal/TermsOfUse";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Terms of Use | Apekon",
  description: "The terms for using apekon.com, the personal website and portfolio of Andreas Zorpidis.",
};

// Page composition only (shared file: owned by nobody). The <main> attributes are the original's:
// the runtime reads data-barba-namespace, data-scroll-loop*, data-nav-section and data-rhythm from it.
export default function Page() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-barba="container"
      data-barba-namespace="terms"
      className="barba-container"
    >
      <TermsOfUse />
      <div className="footer-gap" aria-hidden="true"></div>
      <Footer />
    </main>
  );
}

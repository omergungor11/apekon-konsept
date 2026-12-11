import type { Metadata } from "next";
import PrivacyPolicy from "@/components/legal/PrivacyPolicy";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | Apekon",
  description: "How apekon.com, the personal website of Andreas Zorpidis, handles your personal data, cookies and your rights.",
};

// Page composition only (shared file: owned by nobody). The <main> attributes are the original's:
// the runtime reads data-barba-namespace, data-scroll-loop*, data-nav-section and data-rhythm from it.
export default function Page() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-barba="container"
      data-barba-namespace="privacy"
      className="barba-container"
    >
      <PrivacyPolicy />
      <div className="footer-gap" aria-hidden="true"></div>
      <Footer />
    </main>
  );
}

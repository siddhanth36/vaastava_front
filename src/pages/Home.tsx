import { Page } from "../components/layout/Page";
import { Hero } from "../components/hero/Hero";
import { Pillars, Steps } from "../components/sections/Pillars";
import { ConsultationPanels } from "../components/sections/ConsultationPanels";
import { Consultant } from "../components/sections/Consultant";
import { FinalCTA } from "../components/sections/FinalCTA";
import { Testimonials } from "../components/sections/Testimonials";

export default function Home() {
  return (
    <Page
      title="Vaastava — Mahavastu Vastu consultant, Ravi Kushal · Mysuru"
      description="Vaastava: Mahavastu, Vastu Shastra, numerology and spiritual guidance with Ravi Kushal, Mysuru. Book a consultation online — fees shown upfront, secure payment."
      path="/"
    >
      <Hero />
      <Pillars />
      <Steps />
      <ConsultationPanels />
      <Consultant />
      <Testimonials />
      <FinalCTA />
    </Page>
  );
}

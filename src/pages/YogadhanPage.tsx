import { Page } from "../components/layout/Page";
import { Picture } from "../components/ui/Picture";
import { ButtonLink } from "../components/ui/Button";
import { TLink } from "../components/ui/TLink";
import { Yogadhan } from "../components/sections/Yogadhan";
import { FreeAdvice } from "../components/sections/FreeAdvice";
import { enquiryPath } from "../data/booking";
import { yogadhan } from "../data/pricing";

export default function YogadhanPage() {
  return (
    <Page
      title="Yogadhan — free advice every Saturday"
      description="Yogadhan is Vaastava's free Vastu advice session, offered every Saturday. 30-minute sessions, booked in advance."
      path="/yogadhan"
      image="/images/warm-room-1600.webp"
    >
      <header className="relative isolate flex min-h-[88svh] flex-col justify-end overflow-hidden bg-cocoa text-ivory">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Picture name="warm-room" alt="A quiet room washed in warm evening light" priority sizes="100vw" className="img-cover scale-[1.15] opacity-55" data-parallax="0.08" position="50% 40%" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#39231F_5%,rgba(33,29,25,.28)_70%)]" />
        <div className="shell pb-[clamp(2.5rem,7vh,5rem)] pt-[calc(var(--nav-h)+3rem)]">
          <nav aria-label="Breadcrumb" className="t-label flex gap-2 text-ivory/55" data-reveal="up">
            <TLink to="/" className="link-r">Home</TLink>
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-bronze-light">Yogadhan</span>
          </nav>
          <h1 data-reveal="words" className="t-mega mt-10">
            Yoga<em className="text-lotus">dhan</em>
          </h1>
          <div className="mt-10 grid gap-8 border-t border-ivory/20 pt-8 md:grid-cols-[1fr_auto] md:items-end">
            <dl className="grid grid-cols-3 gap-6 sm:max-w-xl" data-reveal="up">
              {[
                ["When", yogadhan.day],
                ["Length", "30 minutes"],
                ["Fee", yogadhan.price],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="t-label text-ivory/50">{k}</dt>
                  <dd className="t-h4 mt-2">{v}</dd>
                </div>
              ))}
            </dl>
            <div data-reveal="up">
              <ButtonLink to={enquiryPath("Yogadhan free advice (Saturday)")} variant="bronze">
                Request a Yogadhan slot
              </ButtonLink>
            </div>
          </div>
        </div>
      </header>
      <Yogadhan withLink={false} />
      <FreeAdvice />
    </Page>
  );
}

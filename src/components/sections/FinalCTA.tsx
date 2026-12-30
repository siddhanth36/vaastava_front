import { ArrowRight, ShieldCheck } from "lucide-react";
import { Picture } from "../ui/Picture";
import { ButtonLink } from "../ui/Button";
import { TLink } from "../ui/TLink";
import { Lotus } from "../ui/Lotus";
import { site } from "../../data/site";

export function FinalCTA({
  title = (
    <>
      Begin your journey to <em className="cta-em">harmony.</em>
    </>
  ),
  text = "Book a consultation in a few minutes. The fee is shown before you pay, payment is secured by Razorpay, and our team calls you to fix a time.",
}: {
  title?: React.ReactNode;
  text?: string;
}) {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-indigo text-ivory">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <Picture
          name="paths-dusk"
          alt=""
          sizes="100vw"
          className="img-cover scale-[1.18]"
          position="62% 60%"
          data-parallax="0.08"
        />
      </div>
      <div aria-hidden className="cta-veil absolute inset-0 -z-10" />
      <div className="shell flex min-h-[86svh] flex-col justify-center py-28">
        <Lotus className="w-14 text-champagne" strokeWidth={1.1} />
        <p className="t-label mt-6 text-champagne" data-reveal="up">
          Begin
        </p>
        <h2 id="cta-title" data-reveal="words" className="t-display mt-6 max-w-[15ch]">
          {title}
        </h2>
        <p data-reveal="up" className="t-lead mt-8 max-w-[34rem] text-ivory/85">
          {text}
        </p>
        <div data-reveal="up" className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-4">
          <ButtonLink to="/book" variant="bronze" className="min-h-16 px-7 sm:px-9">
            Book a Consultation
          </ButtonLink>
          <ButtonLink to="/general-consultation" variant="ghost" className="cta-ghost min-h-16 px-7 sm:px-9">
            Click Here for General Consultation
          </ButtonLink>
          <TLink to="/price-list" className="group inline-flex items-center gap-2 text-[0.95rem] font-semibold text-champagne sm:ml-3">
            <span className="link-u">View the price list</span>
            <ArrowRight aria-hidden className="size-4 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.5} />
          </TLink>
        </div>
        <p data-reveal="up" className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ivory/75">
          <ShieldCheck aria-hidden className="size-5 text-champagne" strokeWidth={1.4} />
          Secure payment via Razorpay ·
          <a href={site.phoneHref} className="link-u text-ivory/90">
            or call {site.phone}
          </a>
        </p>
      </div>
    </section>
  );
}

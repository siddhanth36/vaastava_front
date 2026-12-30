import { Picture } from "../ui/Picture";
import { Label } from "../ui/Label";
import { ButtonLink } from "../ui/Button";
import { TLink } from "../ui/TLink";
import { enquiryPath } from "../../data/booking";
import { yogadhan } from "../../data/pricing";
import { Lotus } from "../ui/Lotus";

export function Yogadhan({ withLink = true }: { withLink?: boolean }) {
  return (
    <section aria-labelledby="yogadhan-title" className="grain relative overflow-hidden bg-peach bg-[linear-gradient(135deg,color-mix(in_oklab,var(--color-lotus)_38%,var(--color-cream))_0%,var(--color-peach)_55%,var(--color-cream)_100%)] text-cocoa">
      <Lotus className="pointer-events-none absolute -right-[6%] bottom-[-4%] w-[min(46vw,620px)] text-rose opacity-35 max-md:hidden" strokeWidth={0.6} />
      <div className="shell section-y relative grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full" data-reveal="clip">
            <Picture
              name="warm-room"
              alt="A quiet room washed in warm evening light, with timber chairs and a small tree"
              sizes="(min-width:1024px) 40vw, 100vw"
              className="img-cover scale-[1.1]"
              data-parallax="0.06"
            />
          </div>
          <p className="t-label absolute -bottom-7 right-0 text-burgundy">Saturdays · {yogadhan.duration} · {yogadhan.price}</p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <Label index="08">Yogadhan</Label>
          <h2 id="yogadhan-title" data-reveal="words" className="t-mega mt-8 text-burgundy">
            Yoga<em className="text-rose">dhan</em>
          </h2>
          <p data-reveal="split" className="t-h4 mt-8 max-w-[22ch]">
            Free advice, every Saturday.
          </p>
          <p data-reveal="up" className="mt-6 max-w-[32rem] text-ink-soft">
            Yogadhan is Vaastava’s free advice session, offered every Saturday. Each session is {yogadhan.duration.replace("min", "minutes")} and
            booked in advance through the Vaastava booking system.
          </p>

          <figure data-reveal="up" className="mt-10 border-l-2 border-lotus pl-6">
            <blockquote lang="kn" className="font-kannada text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-burgundy">
              “ಹುಡುಕಾಟ ಸಾಕು, ಪ್ರಕೃತಿಯ ಸತ್ಯವನ್ನು ಅರಿತು ಸುಖಮಯ ಜೀವನವನ್ನು ಸಾಗಿಸೋಣ”
            </blockquote>
            <figcaption className="mt-3 text-sm text-ink-soft">
              Enough searching — let us realise the truth of nature and lead a happy life.
            </figcaption>
          </figure>

          <div data-reveal="up" className="mt-10 flex flex-wrap items-center gap-5">
            <ButtonLink to={enquiryPath("Yogadhan free advice (Saturday)")}>Request a Yogadhan slot</ButtonLink>
            {withLink && (
              <TLink to="/yogadhan" className="link-u text-sm font-semibold text-burgundy">
                About Yogadhan
              </TLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

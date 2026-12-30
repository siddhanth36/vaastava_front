import { useEffect, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { api, ApiError } from "../lib/booking/api";
import { useLinkToken } from "../lib/booking/linkToken";
import { site } from "../data/site";

/** /transcript?t=<token> — a private, expiring transcript link (legacy links only; transcripts now live in the client dashboard). */
export default function SessionTranscript() {
  const token = useLinkToken("vaastava:transcript");
  const [data, setData] = useState<{ firstName: string; consultationDate: string; transcript: string } | null>(null);
  const [error, setError] = useState<string | null>(token ? null : "This link is incomplete. Please open it again from your message.");

  useEffect(() => {
    if (token) api.transcript(token).then(setData, (e: ApiError) => setError(e.message));
  }, [token]);

  return (
    <Page title="Your session transcript" description="Your private Vaastava consultation transcript." path="/transcript">
      <meta name="robots" content="noindex, nofollow" />
      <PageHero
        label="Session transcript"
        title={
          <>
            Your <em className="text-terracotta">consultation notes.</em>
          </>
        }
        intro={data ? `Namaste ${data.firstName}, here is the summary of your consultation on ${data.consultationDate}.` : "Private to you. Please do not forward this link."}
      />
      <section className="section-y bg-ivory pt-12">
        <div className="shell max-w-[48rem]">
          {data ? (
            <article>
              <div className="whitespace-pre-wrap break-words text-[1.05rem] leading-relaxed">{data.transcript}</div>
              <p className="t-small mt-10 flex items-center gap-2 border-t border-charcoal/15 pt-6 text-ink-muted">
                <Lock aria-hidden className="size-4" /> This private link expires after 30 days. — Vaastava Team
              </p>
            </article>
          ) : error ? (
            <p role="alert" className="text-[1.05rem] text-error">
              {error}{" "}
              <a href={site.phoneHref} className="link-u text-burgundy">
                {site.phone}
              </a>
            </p>
          ) : (
            <Loader2 aria-label="Loading your transcript" className="size-6 animate-spin text-ink-muted" />
          )}
        </div>
      </section>
    </Page>
  );
}

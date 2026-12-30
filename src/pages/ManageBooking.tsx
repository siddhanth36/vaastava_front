import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { BookingDetails } from "../components/booking/BookingDetails";
import { api, ApiError, type BookingSummary } from "../lib/booking/api";
import { useLinkToken } from "../lib/booking/linkToken";

/**
 * /book/manage?t=<token> — opened from a signed "Reschedule appointment" link. The signed token
 * identifies the appointment; every rule (2 moves, 24 h notice, free slot) is checked by the server.
 */
export default function ManageBooking() {
  const token = useLinkToken("vaastava:manage");
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [error, setError] = useState<string | null>(token ? null : "This link is incomplete. Please open it again from your message.");

  useEffect(() => {
    if (token) api.manage(token).then(setBooking, (e: ApiError) => setError(e.message));
  }, [token]);

  return (
    <Page title="Reschedule your appointment" description="Choose a new time for your Vaastava consultation." path="/book/manage">
      <meta name="robots" content="noindex, nofollow" />
      <PageHero
        label="Your appointment"
        crumbs={[{ label: "Book", to: "/book" }]}
        title={
          <>
            Choose a <em className="text-terracotta">new time.</em>
          </>
        }
        intro="Pick a new date and time below. You can reschedule online up to twice, at least 24 hours before your appointment."
      />
      <section className="section-y bg-ivory pt-12">
        <div className="shell max-w-[48rem]">
          {booking ? (
            <BookingDetails booking={booking} auth={{ linkToken: token! }} onChange={setBooking} />
          ) : error ? (
            <div role="alert">
              <p className="text-[1.05rem] text-error">{error}</p>
              <Link to="/book/track" className="t-label link-u mt-6 inline-block text-burgundy">
                Find your booking with your reference instead
              </Link>
            </div>
          ) : (
            <Loader2 aria-label="Loading your appointment" className="size-6 animate-spin text-ink-muted" />
          )}
        </div>
      </section>
    </Page>
  );
}

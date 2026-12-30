import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { Label } from "../components/ui/Label";
import { BookingDetails } from "../components/booking/BookingDetails";
import { BookingLookupForm } from "../components/booking/BookingLookupForm";
import type { BookingSummary } from "../lib/booking/api";
import { site } from "../data/site";

export default function TrackBooking() {
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  // Links in our emails pre-fill the reference; the customer still confirms with their email or mobile number.
  const [params] = useSearchParams();
  const initialReference = (params.get("reference") ?? "").toUpperCase().slice(0, 20);
  const [contact, setContact] = useState<{ email?: string; phone?: string }>({});
  return (
    <Page title="Track your booking" description="Check the status of your Vaastava consultation booking." path="/book/track">
      <PageHero
        label="Track booking"
        crumbs={[{ label: "Book", to: "/book" }]}
        title={
          <>
            Your <em className="text-terracotta">booking.</em>
          </>
        }
        intro="Enter the reference from your confirmation and the email address or mobile number you booked with."
      />
      <section className="section-y bg-ivory pt-12">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label index="01">Find a booking</Label>
            <p className="t-small mt-6 max-w-[20rem] text-ink-muted" data-reveal="up">
              Can’t find your reference? Call{" "}
              <a href={site.phoneHref} className="link-u text-burgundy">
                {site.phone}
              </a>
              .
            </p>
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            {booking ? (
              <div>
                <BookingDetails booking={booking} auth={{ contact }} onChange={setBooking} />
                <button type="button" onClick={() => setBooking(null)} className="t-label link-u mt-8 text-ink-muted">
                  Look up another booking
                </button>
              </div>
            ) : (
              <BookingLookupForm initialReference={initialReference} onFound={(b, c) => (setBooking(b), setContact(c))} />
            )}
          </div>
        </div>
      </section>
    </Page>
  );
}

/**
 * Consultation prices (Vastu and general consultations) are NOT here: they live in the database
 * (consultation_services / consultation_pricing, managed in the CRM) and are served by the booking API.
 */

/** "Vastu for Special People" — eligibility text and session lengths. Options and prices come from the booking API. */
export const lowIncome = {
  eligibility:
    "Daily-wage workers, auto drivers, civil vehicle drivers and Anganwadi teachers, with a monthly income of not more than ₹25,000.",
  /** Session length by booking-catalogue option code (as published on vaastava.com). */
  durations: {
    advice: "30 min",
    "existing-house-vastu": "2 hours",
    "new-house-construction": "2 hours",
    "old-house-renovation": "2 hours",
  } as Record<string, string>,
};

export const yogadhan = {
  duration: "30 min",
  day: "Every Saturday",
  price: "Free",
};

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

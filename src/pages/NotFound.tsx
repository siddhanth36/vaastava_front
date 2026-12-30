import { Page } from "../components/layout/Page";
import { ButtonLink } from "../components/ui/Button";
import { MandalaPlan } from "../components/ui/MandalaPlan";

export default function NotFound() {
  return (
    <Page title="Page not found" description="This page could not be found." path="/404">
      <section className="grain relative flex min-h-[100svh] items-center overflow-hidden bg-ivory pt-[var(--nav-h)]">
        <MandalaPlan className="pointer-events-none absolute -right-[20%] top-1/2 h-[90vh] w-[90vh] -translate-y-1/2 opacity-40" />
        <div className="shell relative">
          <p className="t-label text-bronze-ink">Bearing unknown · 404</p>
          <h1 className="t-display mt-8 max-w-[14ch]">
            This page isn’t on the <em className="text-terracotta">plan.</em>
          </h1>
          <p className="t-lead mt-8 max-w-[30rem] text-ink-muted">
            The address may have changed or never existed. Start again from the homepage.
          </p>
          <div className="mt-10">
            <ButtonLink to="/">Go to the homepage</ButtonLink>
          </div>
        </div>
      </section>
    </Page>
  );
}

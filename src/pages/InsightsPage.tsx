import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { ArticleRow } from "../components/sections/Insights";
import { articles } from "../data/articles";

export default function InsightsPage() {
  return (
    <Page
      title="Insights"
      description="Articles from Vaastava on Vastu for homes, offices and factories, and on reading directions in a plan."
      path="/insights"
    >
      <PageHero
        label="Insights"
        title={
          <>
            Thoughts on space, design &amp; <em className="text-terracotta">harmony.</em>
          </>
        }
        intro="Notes from Vaastava on directions, homes, workplaces and industry."
      />
      <section className="section-y bg-ivory pt-12">
        <ul className="shell grid gap-x-8 gap-y-20 md:grid-cols-2">
          {articles.map((a) => (
            <li key={a.slug} data-reveal="up">
              <ArticleRow a={a} large />
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

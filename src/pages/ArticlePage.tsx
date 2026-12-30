import { useParams } from "react-router-dom";
import { Page } from "../components/layout/Page";
import { Picture } from "../components/ui/Picture";
import { TLink } from "../components/ui/TLink";
import { ArticleRow } from "../components/sections/Insights";
import { FinalCTA } from "../components/sections/FinalCTA";
import { articles, formatDate, getArticle } from "../data/articles";
import NotFound from "./NotFound";

export default function ArticlePage() {
  const { slug } = useParams();
  const a = getArticle(slug);
  if (!a) return <NotFound />;
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 2);

  return (
    <Page title={a.title} description={a.excerpt} path={`/insights/${a.slug}`} image={`/images/${a.cover}-1600.webp`}>
      <article>
        <header className="bg-ivory pt-[calc(var(--nav-h)+clamp(3rem,9vh,6rem))]">
          <div className="shell">
            <nav aria-label="Breadcrumb" className="t-label flex flex-wrap gap-2 text-ink-muted" data-reveal="up">
              <TLink to="/" className="link-r">Home</TLink>
              <span aria-hidden>/</span>
              <TLink to="/insights" className="link-r">Insights</TLink>
            </nav>
            <div className="mx-auto mt-12 max-w-[60rem] text-center">
              <p className="t-label flex justify-center gap-4 text-ink-muted" data-reveal="up">
                <span className="text-bronze-ink">{a.category}</span>
                <time dateTime={a.date}>{formatDate(a.date)}</time>
                <span>{a.author}</span>
              </p>
              <h1 data-reveal="words" className="t-h2 mt-8">
                {a.title}
              </h1>
            </div>
            <div className="mt-16 aspect-[21/9] overflow-hidden" data-reveal="clip">
              <Picture name={a.cover} alt="" priority sizes="100vw" className="img-cover" />
            </div>
          </div>
        </header>

        <div className="bg-ivory py-[clamp(4rem,9vw,8rem)]">
          <div className="shell">
            <div className="mx-auto max-w-[40rem] text-[1.12rem] leading-[1.8]">
              {a.body.map((b, i) =>
                b.type === "p" ? (
                  <p key={i} className={`mb-7 ${i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:text-terracotta" : ""}`}>
                    {b.text}
                  </p>
                ) : b.type === "h" ? (
                  <h2 key={i} className="t-h4 mb-4 mt-12">
                    {b.text}
                  </h2>
                ) : (
                  <div key={i} className="mb-6 border-l border-bronze pl-5">
                    <h2 className="font-serif text-[1.55rem] leading-tight">{b.title}</h2>
                    <p className="mt-1 text-ink-muted">{b.text}</p>
                  </div>
                ),
              )}
              <p className="t-small mt-14 border-t border-charcoal/15 pt-6 text-ink-muted">
                First published on vaastava.com on {formatDate(a.date)}.
              </p>
            </div>
          </div>
        </div>
      </article>

      <section aria-labelledby="more-title" className="border-t border-charcoal/10 bg-ivory py-20">
        <div className="shell">
          <h2 id="more-title" className="t-label text-bronze-ink">More insights</h2>
          <ul className="mt-10 grid gap-12 md:grid-cols-2">
            {more.map((m) => (
              <li key={m.slug}>
                <ArticleRow a={m} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCTA />
    </Page>
  );
}

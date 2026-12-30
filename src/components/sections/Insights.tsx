import { articles, formatDate, type Article } from "../../data/articles";
import { Picture } from "../ui/Picture";
import { Label } from "../ui/Label";
import { TLink } from "../ui/TLink";
import { ArrowRight } from "lucide-react";

export function ArticleRow({ a, large = false }: { a: Article; large?: boolean }) {
  return (
    <TLink to={`/insights/${a.slug}`} className={`group grid gap-6 ${large ? "" : "sm:grid-cols-[minmax(0,13rem)_1fr]"}`}>
      <div className={`relative overflow-hidden bg-peach ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        <Picture
          name={a.cover}
          alt=""
          sizes={large ? "(min-width:1024px) 50vw, 100vw" : "(min-width:640px) 13rem, 100vw"}
          className="img-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
        />
      </div>
      <div className="flex flex-col">
        <p className="t-label flex gap-3 text-ink-muted">
          <span className="text-terracotta-ink">{a.category}</span>
          <time dateTime={a.date}>{formatDate(a.date)}</time>
        </p>
        <h3 className={`mt-3 transition-colors duration-500 group-hover:text-terracotta-ink ${large ? "t-h3" : "t-h4"}`}>{a.title}</h3>
        {large && <p className="mt-4 max-w-[34rem] text-ink-muted">{a.excerpt}</p>}
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy">
          Read <ArrowRight aria-hidden className="size-4 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.5} />
        </span>
      </div>
    </TLink>
  );
}

export function Insights() {
  const [lead, ...rest] = articles;
  return (
    <section aria-labelledby="insights-title" className="section-y bg-ivory">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Label index="11">Insights</Label>
            <h2 id="insights-title" data-reveal="words" className="t-h2 mt-6 max-w-[18ch]">
              Thoughts on space, design &amp; <em className="text-terracotta">harmony.</em>
            </h2>
          </div>
          <TLink to="/insights" className="link-u text-sm font-semibold text-burgundy" data-reveal="up">
            All insights
          </TLink>
        </div>
        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6" data-reveal="up">
            <ArticleRow a={lead} large />
          </div>
          <ul className="grid content-start gap-10 lg:col-span-5 lg:col-start-8">
            {rest.map((a) => (
              <li key={a.slug} data-reveal="up" className="border-t border-saffron/35 pt-8 first:border-0 first:pt-0">
                <ArticleRow a={a} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

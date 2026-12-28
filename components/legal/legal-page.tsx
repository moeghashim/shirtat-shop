import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
import { getLocale } from "@/lib/i18n/server";
import { LAST_UPDATED, LEGAL, type LegalSlug } from "@/lib/legal/content";
import { buildAlternates } from "@/lib/seo";

function clipLegalDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max + 1);
  const breakAt = Math.max(slice.lastIndexOf(" "), slice.lastIndexOf("،"), slice.lastIndexOf("."));
  return (breakAt >= 40 ? slice.slice(0, breakAt) : clean.slice(0, max))
    .trim()
    .replace(/[.,;:،]+$/u, "");
}

export async function legalMetadata(slug: LegalSlug): Promise<Metadata> {
  const locale = await getLocale();
  const page = LEGAL[slug][locale];
  return {
    title: page.title,
    description: clipLegalDescription(page.seoDescription ?? page.intro),
    alternates: buildAlternates({ locale, pathname: LEGAL[slug].path }),
  };
}

export async function LegalPageView({ slug }: { slug: LegalSlug }) {
  const locale = await getLocale();
  const entry = LEGAL[slug];
  const page = entry[locale];
  return (
    <Page>
      <Container className="max-w-3xl">
        <h1 className="text-3xl md:text-5xl font-semibold">{page.title}</h1>
        {entry.legal && (
          <p className="mt-3 text-sm text-muted-foreground">{LAST_UPDATED[locale]}</p>
        )}
        <p className="mt-6 text-lg text-muted-foreground">{page.intro}</p>
        <div className="mt-10 flex flex-col gap-8">
          {page.sections.map((s) => (
            <section key={s.heading} className="flex flex-col gap-2">
              <h2 className="text-xl font-semibold">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p} className="leading-7">
                  {p.includes("@") && !p.includes(" ") ? (
                    <a className="underline" dir="ltr" href={`mailto:${p}`}>
                      {p}
                    </a>
                  ) : (
                    p
                  )}
                </p>
              ))}
              {s.table ? (
                <div className="mt-2 grid gap-2">
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          {s.table.headers.map((header) => (
                            <th key={header} className="py-2 pe-4 text-start font-medium">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((row) => (
                          <tr key={row.join("|")} className="border-b border-border">
                            {row.map((cell) => (
                              <td key={cell} className="py-2 pe-4">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {s.table.footnote ? (
                    <p className="text-sm text-muted-foreground">{s.table.footnote}</p>
                  ) : null}
                </div>
              ) : null}
            </section>
          ))}
        </div>
      </Container>
    </Page>
  );
}

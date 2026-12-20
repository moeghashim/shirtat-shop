import { Link } from "@/components/ui/link";
import {
  collectionBuyingGuide,
  pickBuyingText,
  type BuyingGuideFaq,
  type BuyingGuideSection,
} from "@/lib/collections/buying-guides";
import { getLocale } from "@/lib/i18n/server";
import { faqPageJsonLd } from "@/lib/seo/product";

/** Inline [[/path|label]] markers become internal links. */
function RichSentence({ text }: { text: string }) {
  const parts = text.split(/(\[\[\/[^\]|]+\|[^\]]+\]\])/g);
  return (
    <p className="max-w-3xl leading-7 text-muted-foreground">
      {parts.map((part) => {
        const match = /^\[\[(\/[^\]|]+)\|([^\]]+)\]\]$/.exec(part);
        if (!match) return part;
        const href = match[1] ?? "/";
        const label = match[2] ?? "";
        return (
          <Link className="underline underline-offset-4" href={href} key={`${href}:${label}`}>
            {label}
          </Link>
        );
      })}
    </p>
  );
}

function GuideSection({ locale, section }: { locale: "ar" | "en"; section: BuyingGuideSection }) {
  return (
    <section className="grid gap-3">
      <h3 className="text-xl font-semibold sm:text-2xl">
        {pickBuyingText(section.heading, locale)}
      </h3>
      {section.paragraphs.map((paragraph) => (
        <RichSentence key={paragraph.en} text={pickBuyingText(paragraph, locale)} />
      ))}
    </section>
  );
}

function GuideFaqs({ faqs, locale }: { faqs: BuyingGuideFaq[]; locale: "ar" | "en" }) {
  const items = faqs.map((faq) => ({
    answer: pickBuyingText(faq.answer, locale),
    question: pickBuyingText(faq.question, locale),
  }));
  return (
    <>
      <section className="grid gap-6">
        <h3 className="text-xl font-semibold sm:text-2xl">
          {locale === "ar" ? "أسئلة شائعة" : "Frequently asked questions"}
        </h3>
        <div className="grid gap-5">
          {items.map((item) => (
            <div className="grid gap-2" key={item.question}>
              <h4 className="text-lg font-semibold">{item.question}</h4>
              <p className="max-w-3xl leading-7 text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
      <script type="application/ld+json">{JSON.stringify(faqPageJsonLd(items))}</script>
    </>
  );
}

/** Buyer copy that sits below the product grid on selected collections. */
export async function CollectionBuyingGuide({ handle }: { handle: string }) {
  const guide = collectionBuyingGuide(handle);
  if (!guide) return null;
  const locale = await getLocale();

  return (
    <div className="grid gap-10 border-t border-border pt-10">
      <h2 className="text-2xl font-semibold sm:text-3xl">
        {pickBuyingText(guide.heading, locale)}
      </h2>
      {guide.sections.map((section) => (
        <GuideSection key={section.heading.en} locale={locale} section={section} />
      ))}
      {guide.faqs?.length ? <GuideFaqs faqs={guide.faqs} locale={locale} /> : null}
    </div>
  );
}

import { cn } from "cn";
import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Sections } from "@/components/ui/sections";
import { shopConfig } from "@/lib/config";
import { socialLinks } from "@/lib/config/social";
import { getT } from "@/lib/i18n/server";

import { SocialLinks } from "./social-links";

const FOOTER_GROUPS = [
  {
    heading: "Shop",
    links: [
      { href: "/collections/all", label: "Shop all" },
      { href: "/sales", label: "Sales" },
      { href: "/gift-guide", label: "Gift guide" },
    ],
  },
  {
    heading: "Learn",
    links: [
      { href: "/scripts", label: "Calligraphy scripts" },
      { href: "/glossary", label: "Glossary" },
      { href: "/making-of", label: "Making of" },
      { href: "/roadmap", label: "Roadmap" },
    ],
  },
  {
    heading: "Help",
    links: [
      { href: "/shipping", label: "Shipping" },
      { href: "/refunds", label: "Refunds & returns" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/creators", label: "Sell on Shirtat" },
      { href: "/creators/terms", label: "Designer terms" },
    ],
  },
] as const;

const FOOTER_LEGAL = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
] as const;

const FOOTER_CATEGORY_LINKS = [
  { href: "/collections/islamic-t-shirts", label: "Islamic T-Shirts" },
  { href: "/collections/egyptian", label: "Egyptian Arabic Shirts" },
  { href: "/ramadan-eid-gifts", label: "Ramadan & Eid gifts" },
] as const;

export async function Footer() {
  const t = await getT();

  return (
    <footer>
      {/* pb-22 clears the fixed agent ActionBar pill when it renders */}
      <Container className={cn("pt-20 pb-10", shopConfig.agent.isEnabled && "pb-22")}>
        <Sections>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex max-w-xs flex-col items-start gap-4">
              <Link className="inline-flex" href="/">
                <Image
                  alt="Shirtat"
                  className="h-12 w-auto dark:invert"
                  height={461}
                  src="/shirtat-logo.svg"
                  unoptimized
                  width={554}
                />
              </Link>
              <p className="text-sm leading-6 text-muted-foreground">
                {t("Arabic calligraphy, made to wear")}
              </p>
              {socialLinks.length > 0 && <SocialLinks label={t("Social")} links={socialLinks} />}
            </div>
            <nav aria-label={t("Footer")}>
              <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-x-10">
                {FOOTER_GROUPS.map((group) => (
                  <div className="grid content-start gap-3" key={group.heading}>
                    <h2 className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase rtl:tracking-normal">
                      {t(group.heading)}
                    </h2>
                    <ul className="grid">
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            className="inline-flex min-h-8 cursor-pointer items-center py-1 text-sm transition-opacity hover:opacity-70"
                            href={link.href}
                          >
                            {t(link.label)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </nav>
          </div>
          <nav aria-label={t("Shop by category")} className="grid gap-3">
            <h2 className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase rtl:tracking-normal">
              {t("Shop by category")}
            </h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {FOOTER_CATEGORY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    className="inline-flex min-h-8 cursor-pointer items-center py-1 text-sm transition-opacity hover:opacity-70"
                    href={link.href}
                  >
                    {t(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-3 border-t border-border pt-6 text-xs leading-5 text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <p>{t("© {name}. All rights reserved.", { name: shopConfig.site.name })}</p>
              <nav aria-label={t("Legal")} className="flex flex-wrap items-center gap-x-4">
                {FOOTER_LEGAL.map((link) => (
                  <Link
                    className="inline-flex min-h-8 cursor-pointer items-center transition-colors hover:text-foreground"
                    href={link.href}
                    key={link.href}
                  >
                    {t(link.label)}
                  </Link>
                ))}
              </nav>
            </div>
            <p className="max-w-xl leading-6">
              {t("This project is part of")}{" "}
              <a
                className="inline-flex min-h-8 cursor-pointer items-center gap-1 align-middle font-medium whitespace-nowrap transition-colors hover:text-foreground"
                href="https://10claws.com/"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt=""
                  className="inline-block dark:invert"
                  height={20}
                  src="/10claws-logo.svg"
                  unoptimized
                  width={20}
                />
                10claws
              </a>
              {t(" and is fully managed by")}{" "}
              <span className="inline-flex items-center gap-1 align-middle font-medium whitespace-nowrap">
                <Image
                  alt=""
                  className="inline-block"
                  height={18}
                  src="/grokbot-icon.png"
                  unoptimized
                  width={18}
                />
                Grok Bot
              </span>
              .
            </p>
          </div>
        </Sections>
      </Container>
    </footer>
  );
}

import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { RichTextPage, RichTextPageSkeleton } from "@/components/content/rich-text-page";
import { localizePath } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/server";
import { getShopPolicies, getShopPolicy } from "@/lib/policies/server";
import {
  isDuplicatePolicyHandle,
  POLICY_PAGE_META,
  policyCanonicalPath,
} from "@/lib/policies/types";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";
import { PLACEHOLDER_HANDLE } from "@/lib/static-params";

export async function generateStaticParams() {
  try {
    const policies = await getShopPolicies();
    return policies.length > 0
      ? policies.map(({ handle }) => ({ handle }))
      : [{ handle: PLACEHOLDER_HANDLE }];
  } catch {
    return [{ handle: PLACEHOLDER_HANDLE }];
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/policies/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) return {};
  const canonical = policyCanonicalPath(handle);
  const locale = await getLocale();
  if (canonical) permanentRedirect(localizePath(locale, canonical));
  const policy = await getShopPolicy({
    handle,
  });
  if (!policy) notFound();
  const pathname = `/policies/${policy.handle}`;
  const copy = POLICY_PAGE_META[policy.handle]?.[locale];
  const title = copy?.title ?? policy.title;
  const description = copy?.description;
  return {
    alternates: buildAlternates({ locale, pathname }),
    ...(description ? { description } : {}),
    openGraph: buildOpenGraph({
      ...(description ? { description } : {}),
      locale,
      title,
      type: "website",
      url: pathname,
    }),
    ...(isDuplicatePolicyHandle(policy.handle) ? { robots: { follow: true, index: false } } : {}),
    title,
  };
}

export default function PolicyPage({ params }: PageProps<"/[locale]/policies/[handle]">) {
  return (
    <Suspense fallback={<RichTextPageSkeleton />}>
      <PolicyPageContent params={params} />
    </Suspense>
  );
}

async function PolicyPageContent({
  params,
}: Pick<PageProps<"/[locale]/policies/[handle]">, "params">) {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) notFound();
  const locale = await getLocale();
  const canonical = policyCanonicalPath(handle);
  if (canonical) permanentRedirect(localizePath(locale, canonical));
  const policy = await getShopPolicy({
    handle,
  });
  if (!policy) notFound();
  const copy = POLICY_PAGE_META[policy.handle]?.[locale];
  return <RichTextPage body={policy.body} title={copy?.title ?? policy.title} />;
}

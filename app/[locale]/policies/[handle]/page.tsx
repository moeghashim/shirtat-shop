import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { RichTextPage, RichTextPageSkeleton } from "@/components/content/rich-text-page";
import { getLocale } from "@/lib/i18n/server";
import { getShopPolicies, getShopPolicy } from "@/lib/policies/server";
import { isDuplicatePolicyHandle } from "@/lib/policies/types";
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
  const policy = await getShopPolicy({
    handle,
  });
  if (!policy) notFound();
  const pathname = `/policies/${policy.handle}`;
  const locale = await getLocale();
  return {
    alternates: buildAlternates({ locale, pathname }),
    openGraph: buildOpenGraph({
      locale,
      title: policy.title,
      type: "website",
      url: pathname,
    }),
    ...(isDuplicatePolicyHandle(policy.handle) ? { robots: { follow: true, index: false } } : {}),
    title: policy.title,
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
  const policy = await getShopPolicy({
    handle,
  });
  if (!policy) notFound();
  return <RichTextPage body={policy.body} title={policy.title} />;
}

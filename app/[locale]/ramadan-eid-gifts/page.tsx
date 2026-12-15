import { GuideArticle } from "@/components/guides/article";
import { guideMetadata } from "@/lib/guides/meta";
import { RAMADAN_EID_GUIDE } from "@/lib/guides/ramadan-eid";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata() {
  return guideMetadata(RAMADAN_EID_GUIDE, await getLocale());
}

export default async function RamadanEidGiftsPage() {
  return <GuideArticle guide={RAMADAN_EID_GUIDE} locale={await getLocale()} />;
}

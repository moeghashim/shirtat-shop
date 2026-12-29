const POSTER_HANDLES = [
  "al-adab-print",
  "al-hubb-wal-salam-print",
  "al-kiram-qaleel-print",
  "al-zulm-print",
  "ana-ibn-jala-print",
  "la-ghina-kal-aql-print",
  "lahez-kalamak-garh-print",
  "rise-up-print",
  "sa-ateer-yawman-print",
  "tafakkar-print",
] as const;

function redirect(source: string, destination: string) {
  return { destination, permanent: true, source };
}

const POLICY_REDIRECTS = [
  ["/policies/contact-information", "/contact"],
  ["/policies/privacy-policy", "/privacy"],
  ["/policies/refund-policy", "/refunds"],
  ["/policies/shipping-policy", "/shipping"],
  ["/policies/terms-of-sale", "/terms"],
  ["/policies/terms-of-service", "/terms"],
] as const;

export function shirtatRedirects() {
  const catalog = "/collections/all";
  const catalogAr = "/ar/collections/all";
  const hoodies = "/collections/hoodies";
  const hoodiesAr = "/ar/collections/hoodies";
  const ramadan = "/ramadan-eid-gifts";
  const ramadanAr = "/ar/ramadan-eid-gifts";
  return [
    redirect("/log", "/making-of"),
    ...POLICY_REDIRECTS.flatMap(([source, destination]) => [
      redirect(source, destination),
      redirect(`${source}/`, destination),
      redirect(`/ar${source}`, `/ar${destination}`),
      redirect(`/ar${source}/`, `/ar${destination}`),
    ]),
    redirect("/arabic-calligraphy-hoodie", hoodies),
    redirect("/arabic-calligraphy-hoodie/", hoodies),
    redirect("/ar/arabic-calligraphy-hoodie", hoodiesAr),
    redirect("/ar/arabic-calligraphy-hoodie/", hoodiesAr),
    redirect("/eid-gift-t-shirt", ramadan),
    redirect("/eid-gift-t-shirt/", ramadan),
    redirect("/ar/eid-gift-t-shirt", ramadanAr),
    redirect("/ar/eid-gift-t-shirt/", ramadanAr),
    redirect("/collections/prints", catalog),
    redirect("/collections/prints/", catalog),
    redirect("/collections/prints.md", `${catalog}.md`),
    redirect("/ar/collections/prints", catalogAr),
    redirect("/ar/collections/prints/", catalogAr),
    redirect("/ar/collections/prints.md", `${catalogAr}.md`),
    redirect("/en/collections/prints", catalog),
    redirect("/en/collections/prints.md", `${catalog}.md`),
    redirect("/collections/posters-prints", catalog),
    redirect("/collections/posters-prints/", catalog),
    redirect("/collections/posters-prints.md", `${catalog}.md`),
    redirect("/ar/collections/posters-prints", catalogAr),
    redirect("/ar/collections/posters-prints/", catalogAr),
    redirect("/ar/collections/posters-prints.md", `${catalogAr}.md`),
    redirect("/en/collections/posters-prints", catalog),
    redirect("/en/collections/posters-prints.md", `${catalog}.md`),
    ...POSTER_HANDLES.flatMap((handle) => [
      redirect(`/products/${handle}`, catalog),
      redirect(`/products/${handle}.md`, `${catalog}.md`),
      redirect(`/ar/products/${handle}`, catalogAr),
      redirect(`/ar/products/${handle}.md`, `${catalogAr}.md`),
    ]),
  ];
}

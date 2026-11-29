export function shirtatRedirects() {
  return [
    { destination: "/making-of", permanent: true, source: "/log" },
    {
      destination: "/collections/posters-prints",
      permanent: true,
      source: "/collections/prints",
    },
    {
      destination: "/collections/posters-prints",
      permanent: true,
      source: "/collections/prints/",
    },
    {
      destination: "/ar/collections/posters-prints",
      permanent: true,
      source: "/ar/collections/prints",
    },
    {
      destination: "/ar/collections/posters-prints",
      permanent: true,
      source: "/ar/collections/prints/",
    },
    {
      destination: "/collections/posters-prints",
      permanent: true,
      source: "/en/collections/prints",
    },
  ];
}

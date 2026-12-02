/** Square-cropped designer logo/photo, with initials when none is uploaded. */
export function DesignerAvatar({
  decorative = false,
  initials,
  loading,
  name,
  shape = "circle",
  size = 96,
  url,
}: {
  decorative?: boolean;
  initials: string;
  loading?: "eager" | "lazy";
  name: string;
  shape?: "circle" | "tile";
  size?: number;
  url: string | null;
}) {
  const style = { height: size, width: size };
  const frame =
    shape === "tile" ? "rounded-2xl bg-muted object-contain" : "rounded-full object-cover";
  if (url) {
    return (
      // oxlint-disable-next-line next/no-img-element -- designer uploads are same-origin signed URLs, not a next/image remote pattern
      <img
        alt={decorative ? "" : name}
        aria-hidden={decorative ? true : undefined}
        className={`shrink-0 border border-border ${frame}`}
        fetchPriority={loading === "lazy" ? "low" : undefined}
        height={size}
        loading={loading}
        src={url}
        style={style}
        width={size}
      />
    );
  }
  return (
    <span
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : name}
      className={`flex shrink-0 items-center justify-center bg-foreground font-semibold text-background ${shape === "tile" ? "rounded-2xl" : "rounded-full"}`}
      style={{ ...style, fontSize: size / 2.6 }}
    >
      {initials}
    </span>
  );
}

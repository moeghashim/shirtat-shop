import { Button } from "@/components/ui/button";

export function LanguageToggle({ locale, onToggle }: { locale: "ar" | "en"; onToggle: () => void }) {
  const label = locale === "ar" ? "اللغة" : "Language";
  return (
    <Button onClick={onToggle} type="button" variant="outline">
      {label}: {locale === "en" ? "العربية" : "English"}
    </Button>
  );
}

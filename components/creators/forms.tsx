"use client";

import { useActionState, useState } from "react";

import { Link } from "@/components/ui/link";
import { CATEGORIES } from "@/lib/collections/categories";
import {
  applyAction,
  avatarAction,
  changePasswordAction,
  detailsAction,
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  uploadDesignAction,
} from "@/lib/creators/action";
import {
  DESIGNER_PRODUCT_TYPES,
  productTypeSizeLines,
  suggestedColors,
  toggleProductType,
} from "@/lib/creators/product-types";
import type { FormState } from "@/lib/creators/types";
import { useLocale, useT } from "@/lib/i18n/client";

const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-base outline-none focus:ring-2 focus:ring-foreground/30";
const label = "flex flex-col gap-1.5 text-sm font-medium";
const button =
  "rounded-full bg-foreground px-6 py-3 font-medium text-background disabled:opacity-60 cursor-pointer";

function Message({ state }: { state: FormState }) {
  const t = useT();
  if (state.error) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
      >
        {t(state.error)}
      </p>
    );
  }
  if (state.ok) {
    return (
      <p
        role="status"
        className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800"
      >
        {t(state.ok)}
      </p>
    );
  }
  return null;
}

function AvatarField() {
  const t = useT();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  return (
    <fieldset className="flex flex-col gap-3 rounded-xl border border-border p-4">
      <legend className="px-1 text-sm font-medium">{t("Logo or profile picture")} *</legend>
      <p className="text-xs text-muted-foreground">
        {t("Shown on your designer page. Choose which one you are uploading.")}
      </p>
      <div className="flex gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="radio" name="avatarKind" value="photo" defaultChecked />{" "}
          {t("Profile picture")}
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="avatarKind" value="logo" /> {t("Logo")}
        </label>
      </div>
      <div className="flex items-center gap-4">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-xs text-muted-foreground">
          {preview ? (
            // oxlint-disable-next-line next/no-img-element -- the preview is a local object URL
            <img alt="" className="h-full w-full object-cover" src={preview} />
          ) : (
            t("Preview")
          )}
        </span>
        <label className={label}>
          <input
            className="text-sm"
            name="avatar"
            type="file"
            required
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              setError(null);
              setPreview(null);
              if (!f) return;
              if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) {
                setError(t("Logo or profile picture must be PNG, JPG or WebP."));
                e.currentTarget.value = "";
              } else if (f.size > 2 * 1024 * 1024) {
                setError(t("Logo or profile picture must be 2 MB or smaller."));
                e.currentTarget.value = "";
              } else setPreview(URL.createObjectURL(f));
            }}
          />
          <span className="text-xs font-normal text-muted-foreground">
            {t(
              "PNG, JPG or WebP, up to 2 MB. It is shown cropped to a circle; a square image works best.",
            )}
          </span>
          {error && <span className="text-xs text-red-700">{error}</span>}
        </label>
      </div>
    </fieldset>
  );
}

export function AvatarForm() {
  const t = useT();
  const [state, action, pending] = useActionState(avatarAction, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Message state={state} />
      <AvatarField />
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Sending…") : t("Save picture")}
        </button>
      </div>
    </form>
  );
}

export function ApplyForm() {
  const t = useT();
  const locale = useLocale();
  const [state, action, pending] = useActionState(applyAction, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Message state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          {t("Full name")} *
          <input className={input} name="name" required autoComplete="name" maxLength={120} />
        </label>
        <label className={label}>
          {t("Country")} *
          <input
            className={input}
            name="country"
            required
            autoComplete="country-name"
            maxLength={80}
          />
        </label>
        <label className={label}>
          {t("Email")} *
          <input
            className={input}
            name="email"
            type="email"
            required
            autoComplete="email"
            dir="ltr"
          />
        </label>
        <label className={label}>
          {t("Password")} *
          <input
            className={input}
            name="password"
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            dir="ltr"
          />
          <span className="text-xs font-normal text-muted-foreground">
            {t("At least 10 characters. You will use this to sign in.")}
          </span>
        </label>
      </div>
      <label className={label}>
        {t("Portfolio or social links")} *
        <textarea
          className={input}
          name="portfolio"
          rows={2}
          required
          dir="ltr"
          placeholder="https://instagram.com/…"
        />
        <span className="text-xs font-normal text-muted-foreground">
          {t("One per line, or separated by spaces.")}
        </span>
      </label>
      <fieldset className="flex flex-col gap-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">{t("Sample designs")} *</legend>
        <label className={label}>
          {t("Upload files")}
          <input
            className="text-sm"
            name="designFiles"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
          />
          <span className="text-xs font-normal text-muted-foreground">
            {t("Up to 3 files, 4 MB in total. PNG, JPG, WebP, SVG or PDF.")}
          </span>
        </label>
        <label className={label}>
          {t("Or links to your designs")}
          <textarea
            className={input}
            name="designLinks"
            rows={2}
            dir="ltr"
            placeholder="https://…"
          />
        </label>
      </fieldset>
      <AvatarField />
      <label className={label}>
        {t("Short bio")} *
        <textarea className={input} name="bio" rows={4} required maxLength={1200} />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">{t("Preferred payout method")} *</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="payoutMethod" value="paypal" defaultChecked /> PayPal
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="payoutMethod" value="wise" /> Wise
        </label>
      </fieldset>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="agreeTerms" required className="mt-1" />
        <span>
          {t("I agree to the")}{" "}
          <Link className="underline" href="/creators">
            {t("Shirtat designer program terms")}
          </Link>
          .
        </span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="agreeRights" required className="mt-1" />
        <span>
          {t(
            "I confirm I created these designs and own all rights to them, and I grant Shirtat a non-exclusive licence to print and sell approved designs.",
          )}
        </span>
      </label>
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Sending…") : t("Submit application")}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        {t("Already applied?")}{" "}
        <Link className="underline" href="/creators/signin">
          {t("Sign in")}
        </Link>
      </p>
    </form>
  );
}

export function SignInForm() {
  const t = useT();
  const locale = useLocale();
  const [state, action, pending] = useActionState(signInAction, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Message state={state} />
      <label className={label}>
        {t("Email")}
        <input
          className={input}
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
        />
      </label>
      <label className={label}>
        {t("Password")}
        <input
          className={input}
          name="password"
          type="password"
          required
          autoComplete="current-password"
          dir="ltr"
        />
      </label>
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Signing in…") : t("Sign in")}
        </button>
      </div>
      <p className="text-sm">
        <Link className="underline" href="/creators/forgot">
          {t("Forgot your password?")}
        </Link>
      </p>
      <p className="text-sm text-muted-foreground">
        {t("New here?")}{" "}
        <Link className="underline" href="/creators/apply">
          {t("Apply to become a designer")}
        </Link>
      </p>
    </form>
  );
}

export function SubmitDesignForm() {
  const t = useT();
  const locale = useLocale();
  const [state, action, pending] = useActionState(uploadDesignAction, {});
  const [typeIds, setTypeIds] = useState<string[]>([]);
  const selected = DESIGNER_PRODUCT_TYPES.filter((type) => typeIds.includes(type.id));
  const colors = suggestedColors(typeIds);
  return (
    <form action={action} className="flex flex-col gap-5">
      <Message state={state} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">
          {t("1. Suggest a product type (optional)")}
        </legend>
        <p className="text-xs text-muted-foreground">
          {t("We choose the final products and colours for each design. Your suggestions help.")}
        </p>
        <div className="flex flex-wrap gap-2">
          {DESIGNER_PRODUCT_TYPES.map((type) => (
            <label
              key={type.id}
              className="cursor-pointer rounded-full border border-border px-4 py-2 text-sm has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-foreground has-[:focus-visible]:ring-offset-2"
            >
              <input
                checked={typeIds.includes(type.id)}
                className="sr-only"
                name="productTypes"
                onChange={() => setTypeIds((current) => toggleProductType(current, type.id))}
                type="checkbox"
                value={type.id}
              />
              {locale === "ar" ? type.labelAr : type.labelEn}
            </label>
          ))}
        </div>
        {productTypeSizeLines(typeIds, locale).map((line) => (
          <p key={line.id} className="text-xs text-muted-foreground">
            {line.label}: {t("Sizes")}: <span dir="ltr">{line.sizes}</span>
          </p>
        ))}
        {selected.map((type) =>
          type.noteEn ? (
            <p key={`${type.id}-note`} className="text-xs text-muted-foreground">
              {locale === "ar" ? type.noteAr : type.noteEn}
            </p>
          ) : null,
        )}
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{t("Category (optional)")}</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <label
              key={c.id}
              className="cursor-pointer rounded-full border border-border px-4 py-2 text-sm has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background"
            >
              <input className="sr-only" type="radio" name="category" value={c.id} />
              {locale === "ar" ? c.labelAr : c.labelEn}
            </label>
          ))}
        </div>
      </fieldset>
      {colors.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t("2. Suggest colours (optional)")}</legend>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => (
              <label key={color.en} className="flex items-center gap-2 text-sm">
                <input name="colors" type="checkbox" value={color.en} />
                {locale === "ar" ? color.ar : color.en}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className="text-sm font-medium">{t("3. Upload your design")}</p>
      <label className={label}>
        {t("Design file (PNG or SVG, high resolution, up to 4 MB)")} *
        <input
          className="text-sm"
          name="design"
          type="file"
          required
          accept="image/png,image/svg+xml"
        />
      </label>
      <label className={label}>
        {t("Title")} *
        <input className={input} name="title" required maxLength={120} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          {t("Description (English)")}
          <textarea
            className={input}
            name="descriptionEn"
            rows={3}
            maxLength={2000}
            dir="ltr"
            lang="en"
          />
        </label>
        <label className={label}>
          {t("Description (Arabic)")}
          <textarea
            className={input}
            name="descriptionAr"
            rows={3}
            maxLength={2000}
            dir="rtl"
            lang="ar"
          />
        </label>
      </div>
      <label className={label}>
        {t("Tags (comma separated)")}
        <input className={input} name="tags" maxLength={300} />
      </label>
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Sending…") : t("Submit design")}
        </button>
      </div>
    </form>
  );
}

export function DetailsForm({ token }: { token: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(detailsAction, {});
  const [method, setMethod] = useState("paypal");
  if (state.ok) return <Message state={state} />;
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <Message state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          {t("Legal name")} *
          <input className={input} name="legalName" required maxLength={160} autoComplete="name" />
        </label>
        <label className={label}>
          {t("Display name")} *
          <input className={input} name="displayName" required maxLength={80} />
        </label>
        <label className={label}>
          {t("Payout method")} *
          <select
            className={input}
            name="payoutMethod"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          >
            <option value="paypal">PayPal</option>
            <option value="wise">Wise</option>
          </select>
        </label>
        <label className={label}>
          {t("Payout email")} *
          <input className={input} name="payoutEmail" type="email" required dir="ltr" />
        </label>
      </div>
      {method === "wise" && (
        <label className={label}>
          {t("Wise details (account holder, currency, any extra details)")}
          <textarea className={input} name="wiseDetails" rows={2} maxLength={600} />
        </label>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          {t("Country (for tax)")} *
          <input
            className={input}
            name="country"
            required
            maxLength={80}
            autoComplete="country-name"
          />
        </label>
        <label className={label}>
          {t("Tax ID (optional)")}
          <input className={input} name="taxId" maxLength={80} dir="ltr" />
        </label>
      </div>
      <label className={label}>
        {t("Address")} *
        <textarea
          className={input}
          name="address"
          required
          rows={2}
          maxLength={600}
          autoComplete="street-address"
        />
      </label>
      <label className={label}>
        {t("Social handles")}
        <input
          className={input}
          name="socialHandles"
          maxLength={600}
          dir="ltr"
          placeholder="@instagram, @x"
        />
      </label>
      <label className={label}>
        {t("Short bio")}
        <textarea className={input} name="bio" rows={3} maxLength={1200} />
      </label>
      <label className={label}>
        {t("Avatar (PNG, JPG or WebP, up to 2 MB)")}
        <input
          className="text-sm"
          name="avatar"
          type="file"
          accept="image/png,image/jpeg,image/webp"
        />
      </label>
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Sending…") : t("Save my details")}
        </button>
      </div>
    </form>
  );
}

export function ForgotPasswordForm() {
  const t = useT();
  const locale = useLocale();
  const [state, action, pending] = useActionState(forgotPasswordAction, {});
  if (state.ok) return <Message state={state} />;
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Message state={state} />
      <label className={label}>
        {t("Email")}
        <input
          className={input}
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
        />
      </label>
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Sending…") : t("Send reset link")}
        </button>
      </div>
    </form>
  );
}

function NewPasswordFields() {
  const t = useT();
  return (
    <>
      <label className={label}>
        {t("New password")}
        <input
          className={input}
          name="password"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          dir="ltr"
        />
        <span className="text-xs font-normal text-muted-foreground">
          {t("At least 10 characters.")}
        </span>
      </label>
      <label className={label}>
        {t("Confirm new password")}
        <input
          className={input}
          name="confirm"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          dir="ltr"
        />
      </label>
    </>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(resetPasswordAction, {});
  if (state.ok) {
    return (
      <div className="flex flex-col gap-4">
        <Message state={state} />
        <Link className="underline" href="/creators/signin">
          {t("Sign in")}
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <Message state={state} />
      <NewPasswordFields />
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Saving…") : t("Change password")}
        </button>
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const t = useT();
  const [state, action, pending] = useActionState(changePasswordAction, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Message state={state} />
      <label className={label}>
        {t("Current password")}
        <input
          className={input}
          name="current"
          type="password"
          required
          autoComplete="current-password"
          dir="ltr"
        />
      </label>
      <NewPasswordFields />
      <div>
        <button className={button} disabled={pending} type="submit">
          {pending ? t("Saving…") : t("Change password")}
        </button>
      </div>
    </form>
  );
}

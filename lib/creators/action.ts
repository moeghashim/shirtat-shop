"use server";

import { randomBytes } from "node:crypto";

import { checkBotId } from "botid/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { adminDesignersUrl } from "@/lib/admin-api/urls";
import { getCategory } from "@/lib/collections/categories";
import { shopConfig } from "@/lib/config";
import { isLocale, localizePath, type Locale } from "@/lib/i18n";

import {
  authenticate,
  clearSession,
  createSession,
  getSession,
  hashPassword,
  isAdminEmail,
  passwordChangedAtFor,
  verifyPassword,
} from "./auth";
import { queueResetEmail } from "./email";
import { fileMatchesDeclaredType } from "./index";
import { DESIGNER_PRODUCT_TYPES, productTypesFromForm, suggestedColors } from "./product-types";
import { recordDesignSubmission } from "./review-alerts-store";
import {
  consumeResetToken,
  getAdminPasswordHash,
  getCreator,
  getUserByEmail,
  newId,
  saveCreator,
  saveResetToken,
  saveUser,
  setAdminPasswordHash,
  uploadDesignFile,
} from "./store";
import { ADMIN_EMAIL } from "./terms";
import { checkDetailsToken, parseDetailsToken, siteUrl } from "./tokens";
import type {
  CreatorRecord,
  DesignRecord,
  DesignSubmission,
  FormState,
  PayoutMethod,
} from "./types";

const FORM_ERROR: FormState = { error: "Please check the form and try again." };
const RATE_LIMIT: FormState = {
  error: "Too many attempts. Please wait a few minutes and try again.",
};
const BOT_ERROR: FormState = { error: "Please try again." };

const MAX_FILES = 3;
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"];
const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const DESIGN_TYPES = ["image/png", "image/svg+xml"];
const DESIGN_MAX_BYTES = 4 * 1024 * 1024;
const PASSWORD_MIN = 10;
const WINDOW_MS = 10 * 60 * 1000;
const PUBLIC_LIMITS = { apply: 5, forgot: 5, reset: 8, "sign-in": 10 } as const;

const emailField = z.string().max(200);
const localeField = z.string().max(12);
const passwordField = z.string().max(200);

const SIGN_IN = z.strictObject({
  email: emailField,
  locale: localeField,
  password: passwordField,
});
const SIGN_OUT = z.strictObject({ locale: localeField });
const FORGOT = z.strictObject({ email: emailField, locale: localeField });
const RESET = z.strictObject({
  confirm: passwordField,
  password: passwordField,
  token: z.string().max(200),
});
const APPLY = z.strictObject({
  agreeRights: z.string().max(10),
  agreeTerms: z.string().max(10),
  avatarKind: z.string().max(10),
  bio: z.string().max(1200),
  country: z.string().max(80),
  designLinks: z.string().max(2000),
  email: emailField,
  locale: localeField,
  name: z.string().max(120),
  password: passwordField,
  payoutMethod: z.string().max(10),
  portfolio: z.string().max(2000),
});
const AVATAR = z.strictObject({ avatarKind: z.string().max(10) });
const SUBMIT = z.strictObject({
  designLinks: z.string().max(2000),
  note: z.string().max(600),
});
const DETAILS = z.strictObject({
  address: z.string().max(600),
  bio: z.string().max(1200),
  country: z.string().max(80),
  displayName: z.string().max(80),
  legalName: z.string().max(160),
  payoutEmail: emailField,
  payoutMethod: z.string().max(10),
  socialHandles: z.string().max(600),
  taxId: z.string().max(80),
  token: z.string().max(300),
  wiseDetails: z.string().max(600),
});
const UPLOAD = z.strictObject({
  category: z.string().max(40),
  descriptionAr: z.string().max(2000),
  descriptionEn: z.string().max(2000),
  productTypes: z.array(z.string().max(40)).max(DESIGNER_PRODUCT_TYPES.length),
  tags: z.string().max(300),
  title: z.string().max(120),
});
const CHANGE = z.strictObject({
  confirm: passwordField,
  current: passwordField,
  password: passwordField,
});

const attempts = new Map<string, number[]>();

function raw(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function localeOf(value: string): Locale {
  return isLocale(value) ? value : "en";
}

function filesOf(form: FormData, key: string): File[] {
  return form.getAll(key).filter((value): value is File => value instanceof File && value.size > 0);
}

function fileOf(form: FormData, key: string): File | null {
  const value = form.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

function parseLinks(value: string): string[] {
  return value
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => (/^https?:\/\//i.test(part) ? part : `https://${part}`))
    .filter((part) => {
      try {
        const url = new URL(part);
        return url.protocol === "https:" || url.protocol === "http:";
      } catch {
        return false;
      }
    })
    .slice(0, 10);
}

async function limitPublic(bucket: keyof typeof PUBLIC_LIMITS): Promise<FormState | null> {
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip")?.trim() ||
    "unknown";
  const now = Date.now();
  const key = `${bucket}:${ip}`;
  const recent = (attempts.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 2000) {
    for (const [entry, times] of attempts) {
      if (times.every((at) => now - at >= WINDOW_MS)) attempts.delete(entry);
    }
  }
  return recent.length > PUBLIC_LIMITS[bucket] ? RATE_LIMIT : null;
}

async function rejectBots(): Promise<FormState | null> {
  if (!shopConfig.botid.isEnabled) return null;
  const headerList = await headers();
  const bot = await checkBotId({
    advancedOptions: {
      checkLevel: shopConfig.botid.checkLevel,
      headers: Object.fromEntries(headerList.entries()),
    },
  });
  return bot.isBot ? BOT_ERROR : null;
}

async function guardPublic(bucket: keyof typeof PUBLIC_LIMITS): Promise<FormState | null> {
  return (await limitPublic(bucket)) ?? (await rejectBots());
}

async function validFiles(files: File[]): Promise<File[] | string> {
  if (files.length > MAX_FILES) return "Upload up to 3 files.";
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_FILE_BYTES) {
    return "Files must be 4 MB or less in total.";
  }
  if (files.some((file) => !ALLOWED_TYPES.includes(file.type))) {
    return "Files must be PNG, JPG, WebP, SVG or PDF.";
  }
  for (const file of files) {
    if (!(await fileMatchesDeclaredType(file))) {
      return file.type === "image/svg+xml"
        ? "SVG files cannot contain scripts or active content."
        : "Files must be PNG, JPG, WebP, SVG or PDF.";
    }
  }
  return files;
}

async function validAvatar(file: File | null): Promise<File | string> {
  if (!file) return "Add a logo or profile picture.";
  if (!AVATAR_TYPES.includes(file.type) || !(await fileMatchesDeclaredType(file))) {
    return "Logo or profile picture must be PNG, JPG or WebP.";
  }
  if (file.size > AVATAR_MAX_BYTES) return "Logo or profile picture must be 2 MB or smaller.";
  return file;
}

async function uploadAll(id: string, files: File[]): Promise<DesignSubmission["files"]> {
  return Promise.all(files.map((file) => uploadDesignFile(id, file)));
}

export async function avatarAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = AVATAR.safeParse({ avatarKind: raw(form, "avatarKind") });
  if (!parsed.success) return FORM_ERROR;
  const session = await getSession();
  if (!session || session.isAdmin) return { error: "Please sign in." };
  const creator = await getCreator(session.uid);
  if (!creator) return { error: "Please sign in." };
  const file = await validAvatar(fileOf(form, "avatar"));
  if (typeof file === "string") return { error: file };
  creator.avatar = {
    ...(await uploadDesignFile(creator.id, file)),
    kind: parsed.data.avatarKind === "logo" ? "logo" : "photo",
  };
  await saveCreator(creator);
  return { ok: "Saved. Your picture now appears on your designer page." };
}

export async function applyAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = APPLY.safeParse({
    agreeRights: raw(form, "agreeRights"),
    agreeTerms: raw(form, "agreeTerms"),
    avatarKind: raw(form, "avatarKind"),
    bio: raw(form, "bio"),
    country: raw(form, "country"),
    designLinks: raw(form, "designLinks"),
    email: raw(form, "email"),
    locale: raw(form, "locale"),
    name: raw(form, "name"),
    password: raw(form, "password"),
    payoutMethod: raw(form, "payoutMethod"),
    portfolio: raw(form, "portfolio"),
  });
  if (!parsed.success) return FORM_ERROR;
  const blocked = await guardPublic("apply");
  if (blocked) return blocked;

  const locale = localeOf(parsed.data.locale);
  const email = parsed.data.email.toLowerCase();
  const payout = parsed.data.payoutMethod as PayoutMethod;
  const portfolioLinks = parseLinks(parsed.data.portfolio);
  const designLinks = parseLinks(parsed.data.designLinks);
  if (!parsed.data.name || !email || !parsed.data.country || !parsed.data.bio) {
    return { error: "Please fill in all required fields." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (parsed.data.password.length < PASSWORD_MIN) {
    return { error: "Password must be at least 10 characters." };
  }
  if (payout !== "paypal" && payout !== "wise") return { error: "Choose a payout method." };
  if (parsed.data.agreeTerms !== "on" || parsed.data.agreeRights !== "on") {
    return {
      error: "You must accept the program terms and confirm you own the rights to your designs.",
    };
  }
  if (portfolioLinks.length === 0) return { error: "Add at least one portfolio or social link." };
  const files = await validFiles(filesOf(form, "designFiles"));
  if (typeof files === "string") return { error: files };
  if (files.length === 0 && designLinks.length === 0) {
    return { error: "Add at least one sample design (upload or link)." };
  }
  const avatarFile = await validAvatar(fileOf(form, "avatar"));
  if (typeof avatarFile === "string") return { error: avatarFile };
  if (isAdminEmail(email) || (await getUserByEmail(email))) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  const id = newId();
  const now = new Date().toISOString();
  await saveUser({
    createdAt: now,
    email,
    id,
    name: parsed.data.name,
    passwordHash: await hashPassword(parsed.data.password),
  });
  const uploaded = await uploadAll(id, files);
  const avatar = {
    ...(await uploadDesignFile(id, avatarFile)),
    kind: parsed.data.avatarKind === "logo" ? "logo" : "photo",
  } as const;
  const creator: CreatorRecord = {
    agreedToTermsAt: now,
    avatar,
    bio: parsed.data.bio,
    country: parsed.data.country,
    createdAt: now,
    email,
    handle: null,
    id,
    locale,
    name: parsed.data.name,
    payoutMethod: payout,
    portfolioLinks,
    reviewedAt: null,
    status: "pending",
    submissions: [
      { createdAt: now, files: uploaded, links: designLinks, note: "Application sample" },
    ],
    tierOverride: "auto",
    updatedAt: now,
  };
  await saveCreator(creator);
  await createSession({ email, isAdmin: false, uid: id });
  redirect(localizePath(locale, "/creators/dashboard"));
}

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = SIGN_IN.safeParse({
    email: raw(form, "email"),
    locale: raw(form, "locale"),
    password: raw(form, "password"),
  });
  if (!parsed.success) return FORM_ERROR;
  const blocked = await guardPublic("sign-in");
  if (blocked) return blocked;
  const session = await authenticate(parsed.data.email, parsed.data.password);
  if (!session) return { error: "Incorrect email or password." };
  await createSession(session, await passwordChangedAtFor(session));
  if (!session.isAdmin) {
    const creator = await getCreator(session.uid);
    if (creator) await saveCreator({ ...creator, lastSignInAt: new Date().toISOString() });
  }
  // The owner's admin moved to admin.shirtat.co (better-auth); designers stay on the storefront.
  redirect(
    session.isAdmin
      ? adminDesignersUrl()
      : localizePath(localeOf(parsed.data.locale), "/creators/dashboard"),
  );
}

export async function signOutAction(form: FormData): Promise<void> {
  const parsed = SIGN_OUT.safeParse({ locale: raw(form, "locale") });
  await clearSession();
  redirect(localizePath(parsed.success ? localeOf(parsed.data.locale) : "en", "/creators"));
}

export async function submitDesignAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = SUBMIT.safeParse({
    designLinks: raw(form, "designLinks"),
    note: raw(form, "note"),
  });
  if (!parsed.success) return FORM_ERROR;
  const session = await getSession();
  if (!session || session.isAdmin) return { error: "Please sign in." };
  const creator = await getCreator(session.uid);
  if (!creator || creator.status !== "approved") {
    return { error: "Only approved designers can submit designs." };
  }
  const links = parseLinks(parsed.data.designLinks);
  const files = await validFiles(filesOf(form, "designFiles"));
  if (typeof files === "string") return { error: files };
  if (files.length === 0 && links.length === 0) return { error: "Add a file or a link." };
  const uploaded = await uploadAll(creator.id, files);
  creator.submissions.unshift({
    createdAt: new Date().toISOString(),
    files: uploaded,
    links,
    note: parsed.data.note,
  });
  await saveCreator(creator);
  return { ok: "Design submitted. We will review it soon." };
}

export async function detailsAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = DETAILS.safeParse({
    address: raw(form, "address"),
    bio: raw(form, "bio"),
    country: raw(form, "country"),
    displayName: raw(form, "displayName"),
    legalName: raw(form, "legalName"),
    payoutEmail: raw(form, "payoutEmail"),
    payoutMethod: raw(form, "payoutMethod"),
    socialHandles: raw(form, "socialHandles"),
    taxId: raw(form, "taxId"),
    token: raw(form, "token"),
    wiseDetails: raw(form, "wiseDetails"),
  });
  if (!parsed.success) return FORM_ERROR;
  const token = parseDetailsToken(parsed.data.token);
  const creator = token ? await getCreator(token.id) : null;
  if (
    !token ||
    !creator ||
    creator.status !== "approved" ||
    !checkDetailsToken(creator, token.raw)
  ) {
    return { error: "This link has expired or is invalid. Ask us for a new one." };
  }
  const payoutMethod = parsed.data.payoutMethod as PayoutMethod;
  const payoutEmail = parsed.data.payoutEmail.toLowerCase();
  if (
    !parsed.data.legalName ||
    !parsed.data.displayName ||
    !parsed.data.country ||
    !parsed.data.address ||
    (payoutMethod !== "paypal" && payoutMethod !== "wise")
  ) {
    return { error: "Please fill in all required fields." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payoutEmail)) {
    return { error: "Enter a valid payout email." };
  }
  let avatar = creator.details?.avatar;
  const file = fileOf(form, "avatar");
  if (file) {
    if (
      !AVATAR_TYPES.includes(file.type) ||
      file.size > AVATAR_MAX_BYTES ||
      !(await fileMatchesDeclaredType(file))
    ) {
      return { error: "Avatar must be a PNG, JPG or WebP under 2 MB." };
    }
    avatar = await uploadDesignFile(creator.id, file);
  }
  creator.details = {
    address: parsed.data.address,
    avatar,
    bio: parsed.data.bio,
    country: parsed.data.country,
    displayName: parsed.data.displayName,
    legalName: parsed.data.legalName,
    payoutEmail,
    payoutMethod,
    socialHandles: parsed.data.socialHandles,
    submittedAt: new Date().toISOString(),
    taxId: parsed.data.taxId,
    wiseDetails: parsed.data.wiseDetails,
  };
  creator.detailsToken = undefined;
  await saveCreator(creator);
  return { ok: "Thank you. Your details are saved." };
}

export async function uploadDesignAction(_prev: FormState, form: FormData): Promise<FormState> {
  const productTypes = productTypesFromForm(form);
  const parsed = UPLOAD.safeParse({
    category: raw(form, "category"),
    descriptionAr: raw(form, "descriptionAr"),
    descriptionEn: raw(form, "descriptionEn"),
    productTypes: productTypes ?? [],
    tags: raw(form, "tags"),
    title: raw(form, "title"),
  });
  if (!parsed.success || !productTypes) return FORM_ERROR;
  const session = await getSession();
  if (!session || session.isAdmin) return { error: "Please sign in." };
  const creator = await getCreator(session.uid);
  if (!creator || creator.status !== "approved" || !creator.handle) {
    return { error: "Only approved designers can submit designs." };
  }
  if (!parsed.data.title) return { error: "Please fill in all required fields." };
  const category = getCategory(parsed.data.category);
  const allowed = new Set(suggestedColors(productTypes).map((color) => color.en));
  const colors: string[] = [];
  const seenColors = new Set<string>();
  for (const value of form.getAll("colors")) {
    if (typeof value !== "string" || !allowed.has(value) || seenColors.has(value)) continue;
    seenColors.add(value);
    colors.push(value);
  }
  const file = fileOf(form, "design");
  if (!file) return { error: "Add your design file." };
  if (!DESIGN_TYPES.includes(file.type)) return { error: "Designs must be PNG or SVG." };
  if (file.size > DESIGN_MAX_BYTES) return { error: "Each file must be 4 MB or smaller." };
  if (!(await fileMatchesDeclaredType(file))) {
    return {
      error:
        file.type === "image/svg+xml"
          ? "SVG files cannot contain scripts or active content."
          : "Designs must be PNG or SVG.",
    };
  }
  const now = new Date().toISOString();
  const design: DesignRecord = {
    categoryId: category?.id,
    colors,
    createdAt: now,
    descriptionAr: parsed.data.descriptionAr,
    descriptionEn: parsed.data.descriptionEn,
    file: await uploadDesignFile(creator.id, file),
    id: newId(),
    productTypeId: productTypes[0] ?? "",
    productTypeIds: productTypes,
    reviewStatus: "pending",
    status: "submitted",
    tags: [
      ...(category ? [`category:${category.id}`] : []),
      ...parsed.data.tags
        .split(",")
        .map((tag) => tag.trim().slice(0, 40))
        .filter((tag) => {
          const lower = tag.toLowerCase();
          return tag && !/^(creator|designer|category):/.test(lower);
        })
        .slice(0, 10),
    ],
    title: parsed.data.title,
    updatedAt: now,
  };
  creator.designs = [design, ...(creator.designs ?? [])];
  await saveCreator(creator);
  await recordDesignSubmission({
    createdAt: design.createdAt,
    creatorId: creator.id,
    designId: design.id,
    designerName: creator.details?.displayName || creator.name,
  }).catch(() => {
    console.error("[design-alerts] could not record the submission");
  });
  return { ok: "Design submitted. We will review it soon." };
}

/** Always answers the same way so it never reveals whether an account exists. */
export async function forgotPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = FORGOT.safeParse({
    email: raw(form, "email"),
    locale: raw(form, "locale"),
  });
  if (!parsed.success) return FORM_ERROR;
  const blocked = await guardPublic("forgot");
  if (blocked) return blocked;
  const done = {
    ok: "If an account exists for that email, we have sent a reset link. It expires in 1 hour.",
  };
  const email = parsed.data.email.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return done;
  const admin = isAdminEmail(email);
  const user = admin ? null : await getUserByEmail(email);
  if (!admin && !user) return done;
  const token = randomBytes(24).toString("base64url");
  const uid = admin ? "admin" : user!.id;
  await saveResetToken(token, {
    email,
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    uid,
  });
  const link = `${siteUrl()}${localizePath(admin ? "en" : localeOf(parsed.data.locale), "/creators/reset")}?t=${token}`;
  await queueResetEmail({
    link,
    name: admin ? "Moe" : user!.name,
    to: admin ? ADMIN_EMAIL : email,
    uid,
  });
  return done;
}

export async function resetPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = RESET.safeParse({
    confirm: raw(form, "confirm"),
    password: raw(form, "password"),
    token: raw(form, "token"),
  });
  if (!parsed.success) return FORM_ERROR;
  const blocked = await guardPublic("reset");
  if (blocked) return blocked;
  if (parsed.data.password.length < PASSWORD_MIN) {
    return { error: "Password must be at least 10 characters." };
  }
  if (parsed.data.password !== parsed.data.confirm) return { error: "Passwords do not match." };
  const token = await consumeResetToken(parsed.data.token);
  if (!token) return { error: "This link has expired or is invalid. Ask us for a new one." };
  const hash = await hashPassword(parsed.data.password);
  const passwordChangedAt = new Date().toISOString();
  if (token.uid === "admin") {
    await setAdminPasswordHash(hash);
  } else {
    const user = await getUserByEmail(token.email);
    if (!user || user.id !== token.uid) {
      return { error: "This link has expired or is invalid. Ask us for a new one." };
    }
    await saveUser({ ...user, passwordChangedAt, passwordHash: hash });
  }
  await clearSession();
  return { ok: "Your password has been changed. You can sign in now." };
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = CHANGE.safeParse({
    confirm: raw(form, "confirm"),
    current: raw(form, "current"),
    password: raw(form, "password"),
  });
  if (!parsed.success) return FORM_ERROR;
  const session = await getSession();
  if (!session) return { error: "Please sign in." };
  if (parsed.data.password.length < PASSWORD_MIN) {
    return { error: "Password must be at least 10 characters." };
  }
  if (parsed.data.password !== parsed.data.confirm) return { error: "Passwords do not match." };
  const passwordChangedAt = new Date().toISOString();
  if (session.isAdmin) {
    const stored = (await getAdminPasswordHash()) ?? process.env.ADMIN_PASSWORD_HASH ?? "";
    if (!(await verifyPassword(parsed.data.current, stored))) {
      return { error: "Your current password is incorrect." };
    }
    await setAdminPasswordHash(await hashPassword(parsed.data.password));
  } else {
    const user = await getUserByEmail(session.email);
    if (!user || !(await verifyPassword(parsed.data.current, user.passwordHash))) {
      return { error: "Your current password is incorrect." };
    }
    await saveUser({
      ...user,
      passwordChangedAt,
      passwordHash: await hashPassword(parsed.data.password),
    });
  }
  await clearSession();
  return { ok: "Your password has been changed. Please sign in again." };
}

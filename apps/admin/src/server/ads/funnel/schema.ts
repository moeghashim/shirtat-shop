import { z } from "zod";

const dateKey = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD")
  .describe("UTC calendar day as YYYY-MM-DD");

const nonNeg = z.number().finite().nonnegative();
const rateOrNull = z.number().finite().nullable();

const metaDaySchema = z.strictObject({
  atc: nonNeg,
  clicks: nonNeg,
  d: dateKey,
  ic: nonNeg,
  imp: nonNeg,
  pur: nonNeg,
  reach: nonNeg,
  revUsd: nonNeg,
  spendGbp: nonNeg,
  spendUsd: nonNeg,
  visits: nonNeg,
});

const googleDaySchema = z.strictObject({
  clicks: nonNeg,
  conv: nonNeg,
  convValue: nonNeg,
  costUsd: nonNeg,
  d: dateKey,
  imp: nonNeg,
});

const siteDaySchema = z.strictObject({
  atc: nonNeg,
  d: dateKey,
  ic: nonNeg,
  orders: nonNeg,
  pixelPur: nonNeg,
  pv: nonNeg,
  revUsd: nonNeg,
  vc: nonNeg,
});

const landingWindowSchema = z.strictObject({
  link_clicks: nonNeg,
  rate: rateOrNull,
  visits: nonNeg,
});

const planItemSchema = z.strictObject({
  detail: z.string().min(1),
  effect: z.string().min(1),
  group: z.enum(["Ad creative", "Landing page", "Offer", "Tracking"]),
  moe: z.boolean(),
  moeWhy: z.string().min(1),
  n: z.number().int().positive(),
  owner: z.string().min(1),
  title: z.string().min(1),
});

const targetSchema = z.strictObject({
  high: z.number().finite().nonnegative(),
  label: z.string().min(1),
  low: z.number().finite().nonnegative(),
});

const orderSchema = z.strictObject({
  date: dateKey,
  name: z.string().min(1),
  usd: nonNeg,
  where: z.string().min(1),
  who: z.enum(["new", "returning"]),
});

export const funnelSnapshotSchema = z.strictObject({
  asOf: dateKey,
  blockers: z.array(z.string().min(1)).min(1),
  fx: z.number().finite().positive(),
  gaps: z.array(z.string().min(1)).min(1),
  google: z.strictObject({
    conversionActions: z.strictObject({
      enabled: z.number().int().nonnegative(),
      primaryPurchase: z.string().min(1),
      recorded: nonNeg,
      total: z.number().int().nonnegative(),
    }),
    daily: z.array(googleDaySchema).min(1),
    firstDataDay: dateKey,
    name: z.string().min(1),
  }),
  landingFix: z.strictObject({
    before_dec2: landingWindowSchema,
    dec2_to_yesterday: landingWindowSchema,
    dec3_to_yesterday: landingWindowSchema,
  }),
  meta: z.strictObject({
    daily: z.array(metaDaySchema).min(1),
    name: z.string().min(1),
    reach14d: nonNeg,
  }),
  plan: z.array(planItemSchema).min(1),
  site: z.strictObject({
    daily: z.array(siteDaySchema).min(1),
    orders: z.array(orderSchema),
  }),
  targets: z.array(targetSchema).min(1),
  window: z.strictObject({
    end: dateKey,
    start: dateKey,
    today: dateKey,
  }),
});

export type FunnelSnapshot = z.infer<typeof funnelSnapshotSchema>;
export type FunnelPeriod = "14 days" | "Today";

export function parseFunnelSnapshot(input: unknown): { ok: true; data: FunnelSnapshot } | { ok: false; error: string } {
  const parsed = funnelSnapshotSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path.length ? issue.path.join(".") : "payload";
    return { ok: false, error: `${path}: ${issue?.message ?? "invalid"}` };
  }
  if (parsed.data.window.today !== parsed.data.asOf) {
    return { ok: false, error: "window.today must equal asOf" };
  }
  return { ok: true, data: parsed.data };
}

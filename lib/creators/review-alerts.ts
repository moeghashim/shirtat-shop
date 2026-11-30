/** One email per designer for uploads that land inside this window. */
export const REVIEW_ALERT_WINDOW_MS = 20 * 60 * 1000;

export interface DesignAlertNote {
  createdAt: string;
  creatorId: string;
  designId: string;
  designerName: string;
}

export interface DueAlertBatch {
  creatorId: string;
  designIds: string[];
  designerName: string;
  notes: DesignAlertNote[];
  openedAt: string;
}

function at(iso: string): number {
  const value = Date.parse(iso);
  return Number.isFinite(value) ? value : Number.NaN;
}

function dedupe(notes: readonly DesignAlertNote[]): DesignAlertNote[] {
  const byId = new Map<string, DesignAlertNote>();
  for (const note of notes) {
    const designId = note.designId.trim();
    const creatorId = note.creatorId.trim();
    if (!designId || !creatorId) continue;
    const next = { ...note, creatorId, designId };
    const existing = byId.get(designId);
    if (!existing || next.createdAt < existing.createdAt) byId.set(designId, next);
  }
  return [...byId.values()].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.designId.localeCompare(b.designId),
  );
}

/**
 * Closes every elapsed window. Designs uploaded inside one window share an email;
 * a design that arrives after the window stays pending for the next one.
 */
export function dueAlertBatches(
  notes: readonly DesignAlertNote[],
  nowMs: number,
  windowMs = REVIEW_ALERT_WINDOW_MS,
): { due: DueAlertBatch[]; pending: DesignAlertNote[] } {
  const groups = new Map<string, DesignAlertNote[]>();
  for (const note of notes) {
    const creatorId = note.creatorId.trim();
    if (!creatorId) continue;
    const list = groups.get(creatorId) ?? [];
    list.push(note);
    groups.set(creatorId, list);
  }
  const due: DueAlertBatch[] = [];
  const pending: DesignAlertNote[] = [];
  for (const [creatorId, list] of groups) {
    let rest = dedupe(list);
    while (rest.length) {
      const openedAt = rest[0]!.createdAt;
      const openedMs = at(openedAt);
      if (!Number.isFinite(openedMs)) {
        pending.push(rest[0]!);
        rest = rest.slice(1);
        continue;
      }
      const windowEnd = openedMs + windowMs;
      if (nowMs < windowEnd) {
        pending.push(...rest);
        break;
      }
      const ready: DesignAlertNote[] = [];
      const later: DesignAlertNote[] = [];
      for (const note of rest) {
        const createdMs = at(note.createdAt);
        if (Number.isFinite(createdMs) && createdMs <= windowEnd) ready.push(note);
        else later.push(note);
      }
      if (!ready.length) {
        pending.push(...rest);
        break;
      }
      const newest = ready[ready.length - 1]!;
      const designerName =
        newest.designerName.trim() || ready[0]!.designerName.trim() || "A designer";
      due.push({
        creatorId,
        designIds: ready.map((note) => note.designId),
        designerName,
        notes: ready,
        openedAt,
      });
      rest = later;
    }
  }
  due.sort(
    (a, b) => a.openedAt.localeCompare(b.openedAt) || a.creatorId.localeCompare(b.creatorId),
  );
  return { due, pending };
}

function esc(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!,
  );
}

function englishDesigns(count: number): string {
  return count === 1 ? "1 design" : `${count} designs`;
}

function arabicDesigns(count: number): string {
  if (count === 1) return "تصميم واحد";
  if (count === 2) return "تصميمين";
  if (count >= 3 && count <= 10) return `${count} تصميمات`;
  return `${count} تصميمًا`;
}

/** Bilingual owner email: count, designer name, and the review inbox. */
export function reviewAlertMessage(input: {
  count: number;
  designerName: string;
  inboxUrl: string;
}): { html: string; subject: string; text: string } {
  const name = input.designerName.trim() || "A designer";
  const count = Math.max(0, Math.floor(input.count));
  const en = englishDesigns(count);
  const ar = arabicDesigns(count);
  const safeName = esc(name);
  const safeUrl = esc(input.inboxUrl);
  const subject = `${name} submitted ${en} for review · ${ar} بانتظار المراجعة`;
  const text = `${name} submitted ${en} for review.\nOpen the inbox: ${input.inboxUrl}\n\nأرسل ${name} ${ar} بانتظار المراجعة.\nصندوق المراجعة: ${input.inboxUrl}\n`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;line-height:1.6">
<p><strong dir="auto">${safeName}</strong> submitted ${esc(en)} for review.</p>
<p><a href="${safeUrl}">Open the review inbox</a></p>
<hr style="margin:28px 0;border:none;border-top:1px solid #ddd">
<div dir="rtl" lang="ar" style="text-align:right">
<p>أرسل <strong dir="auto">${safeName}</strong> ${esc(ar)} بانتظار المراجعة.</p>
<p><a href="${safeUrl}">افتح صندوق المراجعة</a></p>
</div>
<p style="color:#888;font-size:12px">Shirtat · shirtat.co</p>
</div>`;
  return { html, subject, text };
}

import { Resend } from "resend";

export interface SendEmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function getFromAddress(): string {
  return (
    process.env.RESEND_FROM_EMAIL?.trim() || "BandEight <onboarding@resend.dev>"
  );
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Provider-agnostic email dispatcher.
 * Default: Resend Free Tier (onboarding@resend.dev or verified custom domain).
 * Future multi-user scale: swap this single implementation to Brevo SMTP if desired.
 */
export async function sendEmail(
  payload: SendEmailPayload
): Promise<{ id: string | null; ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      id: null,
      ok: false,
      error: "RESEND_API_KEY belum dikonfigurasi.",
    };
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: getFromAddress(),
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
    text: payload.text,
  });

  if (error) {
    return { id: null, ok: false, error: error.message };
  }

  return { id: data?.id ?? null, ok: true };
}

function wrapWarmEditorialEmail(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footerNote: string;
}): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px 16px;background-color:#FAF8F5;color:#1F1E1C;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.65;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E6E1D6;border-radius:12px;">
    <tr>
      <td style="padding:28px 28px 20px 28px;border-bottom:1px solid #E6E1D6;">
        <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#2D5A43;font-weight:600;">
          ${escapeHtml(params.eyebrow)}
        </div>
        <h1 style="margin:8px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.35;font-weight:500;color:#1F1E1C;">
          ${escapeHtml(params.heading)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:22px 28px;font-size:15px;color:#1F1E1C;">
        ${params.bodyHtml}
        <div style="margin-top:24px;">
          <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background-color:#2D5A43;color:#FAF8F5;text-decoration:none;font-size:14px;font-weight:600;padding:12px 20px;border-radius:8px;">
            ${escapeHtml(params.ctaLabel)}
          </a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background-color:#F2EFE9;border-top:1px solid #E6E1D6;border-radius:0 0 12px 12px;font-size:12px;color:#66615A;">
        ${escapeHtml(params.footerNote)}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendDailyReminderEmail(params: {
  to: string;
  fullName: string | null;
  moduleTitle: string;
  currentStreak: number;
  siteUrl: string;
}) {
  const greetingName = params.fullName?.trim() || "Pelajar BandEight";
  const learnUrl = `${params.siteUrl.replace(/\/$/, "")}/belajar`;

  const bodyHtml = `
    <p style="margin:0 0 14px 0;">Halo ${escapeHtml(greetingName)},</p>
    <p style="margin:0 0 14px 0;color:#66615A;">
      Waktunya 15 menit tenang sebelum istirahat malam (21.00 WIB). Materi hari ini sudah siap di ruang belajarmu:
    </p>
    <div style="padding:14px 16px;background-color:#FAF8F5;border:1px solid #E6E1D6;border-radius:8px;margin-bottom:16px;">
      <div style="font-size:12px;color:#66615A;margin-bottom:4px;">Materi Hari Ini</div>
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:17px;color:#1F1E1C;font-weight:500;">
        ${escapeHtml(params.moduleTitle)}
      </div>
    </div>
    <p style="margin:0;font-size:13.5px;color:#66615A;">
      Streak aktif saat ini: <strong style="color:#1F1E1C;">${params.currentStreak} hari</strong>. Selesaikan sesi 15 menit malam ini untuk menjaga konsistensi menuju IELTS Academic Band 8.0.
    </p>
  `;

  const html = wrapWarmEditorialEmail({
    eyebrow: "BandEight · Pengingat 21.00 WIB",
    heading: "Sesi 15 Menit Hari Ini Menunggumu",
    bodyHtml,
    ctaLabel: "Mulai Sesi Belajar",
    ctaUrl: learnUrl,
    footerNote:
      "Kamu dapat mematikan pengingat harian kapan saja di halaman Progres -> Pengaturan Profil.",
  });

  const text = `Halo ${greetingName},\n\nWaktunya sesi 15 menit BandEight (21.00 WIB).\nMateri hari ini: ${params.moduleTitle}\nStreak aktif: ${params.currentStreak} hari.\n\nMulai belajar di: ${learnUrl}`;

  return sendEmail({
    to: params.to,
    subject: `BandEight 21.00 WIB: ${params.moduleTitle}`,
    html,
    text,
  });
}

export async function sendWeeklyReportEmail(params: {
  to: string;
  fullName: string | null;
  weekStart: string;
  weekEnd: string;
  totalMinutes: number;
  sessionsCompleted: number;
  averageQuizScore: number | null;
  summaryMarkdown: string;
  siteUrl: string;
}) {
  const greetingName = params.fullName?.trim() || "Pelajar BandEight";
  const progressUrl = `${params.siteUrl.replace(/\/$/, "")}/progres`;

  const safeSummaryHtml = escapeHtml(params.summaryMarkdown).replace(
    /\n/g,
    "<br />"
  );

  const avgLabel =
    params.averageQuizScore !== null
      ? `${params.averageQuizScore.toFixed(0)}%`
      : "—";

  const bodyHtml = `
    <p style="margin:0 0 14px 0;">Halo ${escapeHtml(greetingName)},</p>
    <p style="margin:0 0 16px 0;color:#66615A;">
      Berikut rangkuman progres belajar IELTS Academic kamu untuk periode <strong>${escapeHtml(params.weekStart)}</strong> hingga <strong>${escapeHtml(params.weekEnd)}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;border-collapse:separate;border-spacing:8px 0;">
      <tr>
        <td style="padding:12px;background-color:#FAF8F5;border:1px solid #E6E1D6;border-radius:8px;width:33%;">
          <div style="font-size:11px;color:#66615A;">Total Menit</div>
          <div style="font-family:monospace;font-size:18px;font-weight:600;color:#1F1E1C;margin-top:4px;">${params.totalMinutes} mnt</div>
        </td>
        <td style="padding:12px;background-color:#FAF8F5;border:1px solid #E6E1D6;border-radius:8px;width:33%;">
          <div style="font-size:11px;color:#66615A;">Sesi Tuntas</div>
          <div style="font-family:monospace;font-size:18px;font-weight:600;color:#1F1E1C;margin-top:4px;">${params.sessionsCompleted} sesi</div>
        </td>
        <td style="padding:12px;background-color:#FAF8F5;border:1px solid #E6E1D6;border-radius:8px;width:33%;">
          <div style="font-size:11px;color:#66615A;">Rata-rata Kuis</div>
          <div style="font-family:monospace;font-size:18px;font-weight:600;color:#2D5A43;margin-top:4px;">${avgLabel}</div>
        </td>
      </tr>
    </table>
    <div style="padding:16px;background-color:#FAF8F5;border:1px solid #E6E1D6;border-radius:8px;font-size:14px;color:#1F1E1C;">
      ${safeSummaryHtml}
    </div>
  `;

  const html = wrapWarmEditorialEmail({
    eyebrow: "BandEight · Rapor Mingguan",
    heading: `Rekap Belajar (${params.weekStart} – ${params.weekEnd})`,
    bodyHtml,
    ctaLabel: "Buka Dashboard Progres",
    ctaUrl: progressUrl,
    footerNote:
      "Rapor ini juga tersimpan permanen di arsip Rapor Mingguan pada halaman Progres.",
  });

  const text = `Rapor Mingguan BandEight (${params.weekStart} - ${params.weekEnd})\nTotal Menit: ${params.totalMinutes} menit\nSesi Selesai: ${params.sessionsCompleted}\nRata-rata Kuis: ${avgLabel}\n\n${params.summaryMarkdown}\n\nLihat detail: ${progressUrl}`;

  return sendEmail({
    to: params.to,
    subject: `Rapor Mingguan BandEight (${params.weekStart} – ${params.weekEnd})`,
    html,
    text,
  });
}


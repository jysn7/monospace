import "server-only";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendInviteEmail(input: {
  to: string;
  kind: "staff" | "client";
  inviteUrl: string;
  orgName: string;
  inviterName: string;
}) {
  const subject = input.kind === "staff"
    ? `You've been invited to join ${input.orgName}`
    : `${input.orgName} invited you to their client portal`;

  const cta = input.kind === "staff"
    ? "Accept invitation"
    : "Accept invitation";

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: input.to,
    subject,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px 0;color:#0f1112;">
        <p style="font-size:14px;line-height:1.6;">Hi,</p>
        <p style="font-size:14px;line-height:1.6;">
          ${input.inviterName} invited you to ${input.kind === "staff" ? "join the team" : "the client portal"} at
          <strong>${input.orgName}</strong>.
        </p>
        <p style="margin:24px 0;">
          <a href="${input.inviteUrl}"
             style="display:inline-block;background:#0f1112;color:#fefffe;text-decoration:none;padding:10px 18px;border-radius:6px;font-size:14px;font-weight:500;">
            ${cta}
          </a>
        </p>
        <p style="font-size:12px;color:#71717a;line-height:1.6;">
          This link expires in 72 hours. If you weren't expecting this, you can ignore this email.
        </p>
        <p style="font-size:12px;color:#a1a1aa;word-break:break-all;">
          ${input.inviteUrl}
        </p>
      </div>
    `,
  });
}
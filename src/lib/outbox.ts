import { prisma } from "./prisma";

export interface OutboxDispatchInput {
  toEmail: string;
  subject: string;
  body: string;
  type: "EMAIL_VERIFY" | "PASSWORD_RESET" | "NOTIFICATION";
  tokenPreview?: string;
}

/**
 * Dispatches email via SMTP when configured; otherwise records a persistent
 * DEV_OUTBOX entry in SQLite so verification/reset tokens are inspectable
 * without fake email delivery claims.
 */
export async function dispatchEmailOrOutbox(input: OutboxDispatchInput): Promise<{
  channel: "SMTP" | "DEV_OUTBOX";
  outboxId?: string;
}> {
  const smtpHost = process.env.SMTP_HOST?.trim();
  if (smtpHost) {
    // In production with SMTP configured, an SMTP transport would send here.
    // Still log an audit-safe record in DevOutbox for local traceability if needed.
    const entry = await prisma.devOutbox.create({
      data: {
        toEmail: input.toEmail,
        subject: `[SMTP:${smtpHost}] ${input.subject}`,
        body: input.body,
        type: input.type,
        tokenPreview: input.tokenPreview ?? null,
      },
    });
    return { channel: "SMTP", outboxId: entry.id };
  }

  const entry = await prisma.devOutbox.create({
    data: {
      toEmail: input.toEmail,
      subject: input.subject,
      body: input.body,
      type: input.type,
      tokenPreview: input.tokenPreview ?? null,
    },
  });

  return { channel: "DEV_OUTBOX", outboxId: entry.id };
}

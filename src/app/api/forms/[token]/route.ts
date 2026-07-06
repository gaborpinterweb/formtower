import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db/client";
import { ensureDatabase } from "@/lib/db/bootstrap";
import { forms, formAllowedDomains, submissions } from "@/lib/db/schema";
import { sendSubmissionEmail } from "@/lib/email/service";
import { domainIsAllowed, normalizeOriginDomain } from "@/lib/forms/domain";
import { findReplyTo, parseSubmissionPayload } from "@/lib/forms/parse-submission";
import { createId } from "@/lib/ids";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function requestDomain(request: Request): string | null {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  return normalizeOriginDomain(origin || referer || "");
}

function requestIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (!forwarded) {
    return null;
  }

  const first = forwarded.split(",")[0];
  return first ? first.trim() : null;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  try {
    await ensureDatabase();
    const { token } = await context.params;

    const [form] = await db.select().from(forms).where(eq(forms.token, token)).limit(1);
    if (!form) {
      return NextResponse.json({ success: false, error: "Invalid form token." }, { status: 404 });
    }

    const domain = requestDomain(request);
    if (!domain) {
      return NextResponse.json(
        { success: false, error: "Origin domain could not be determined." },
        { status: 400 },
      );
    }

    const allowedDomains = await db
      .select({ domain: formAllowedDomains.domain })
      .from(formAllowedDomains)
      .where(eq(formAllowedDomains.formId, form.id));

    const allowedDomainValues = allowedDomains.map((item) => item.domain);
    if (!domainIsAllowed(domain, allowedDomainValues)) {
      return NextResponse.json({ success: false, error: "Domain is not allowed." }, { status: 403 });
    }

    const payload = await parseSubmissionPayload(request);
    const submissionId = createId("sub");
    const now = new Date();
    const ip = requestIp(request);
    const userAgent = request.headers.get("user-agent");

    await db.insert(submissions).values({
      id: submissionId,
      formId: form.id,
      payload,
      ip,
      userAgent,
      status: "received",
      error: null,
      createdAt: now,
    });

    try {
      await sendSubmissionEmail({
        formId: form.id,
        payload,
        domain,
        ip,
        userAgent,
        replyTo: findReplyTo(payload),
        submittedAt: now,
      });

      await db
        .update(submissions)
        .set({ status: "success", error: null })
        .where(and(eq(submissions.id, submissionId), eq(submissions.formId, form.id)));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Email delivery failed.";
      await db
        .update(submissions)
        .set({ status: "failed", error: message })
        .where(and(eq(submissions.id, submissionId), eq(submissions.formId, form.id)));

      return NextResponse.json({ success: false, error: message }, { status: 502 });
    }

    if (form.successRedirect) {
      return NextResponse.redirect(form.successRedirect, 303);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unhandled submission failure.",
      },
      { status: 400 },
    );
  }
}

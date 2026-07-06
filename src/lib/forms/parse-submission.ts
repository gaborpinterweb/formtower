type SubmissionPayload = Record<string, unknown>;

function formDataToPayload(formData: FormData): SubmissionPayload {
  const payload: SubmissionPayload = {};

  for (const [key, value] of formData.entries()) {
    const parsed =
      value instanceof File
        ? {
            filename: value.name,
            size: value.size,
            type: value.type,
          }
        : value;

    const existing = payload[key];
    if (existing === undefined) {
      payload[key] = parsed;
      continue;
    }

    if (Array.isArray(existing)) {
      payload[key] = [...existing, parsed];
      continue;
    }

    payload[key] = [existing, parsed];
  }

  return payload;
}

export async function parseSubmissionPayload(
  request: Request,
): Promise<SubmissionPayload> {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new Error("JSON payload must be an object.");
    }

    return body as SubmissionPayload;
  }

  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    const formData = await request.formData();
    return formDataToPayload(formData);
  }

  throw new Error("Unsupported content type.");
}

export function findReplyTo(payload: SubmissionPayload): string | undefined {
  const candidates = ["email", "replyTo", "reply_to", "contactEmail"];

  for (const key of candidates) {
    const value = payload[key];
    if (typeof value === "string" && /\S+@\S+\.\S+/.test(value)) {
      return value;
    }
  }

  return undefined;
}

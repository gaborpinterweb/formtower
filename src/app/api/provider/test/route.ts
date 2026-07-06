import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth/session";
import { testProviderConnection } from "@/lib/email/service";
import { providerSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = providerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid provider payload." },
        { status: 400 },
      );
    }

    await testProviderConnection(parsed.data);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Connection failed.",
      },
      { status: 400 },
    );
  }
}

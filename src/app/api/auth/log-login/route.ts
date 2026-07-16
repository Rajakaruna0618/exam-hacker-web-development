import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/db";
import { loginLogs, users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { ipAddress, userAgent } = await req.json();

    const user = await db.query.users.findFirst({
      where: eq(users.email, session.user.email),
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await db.insert(loginLogs).values({
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      provider: user.provider,
      ipAddress: ipAddress ?? null,
      userAgent: userAgent ?? null,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Log login error:", error);
    return NextResponse.json({ error: "Failed to log login" }, { status: 500 });
  }
}

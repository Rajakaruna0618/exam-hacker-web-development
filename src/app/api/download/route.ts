import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/db";
import { files, downloadLogs, users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const { fileId } = await req.json();

    const file = await db.query.files.findFirst({
      where: eq(files.id, parseInt(fileId)),
    });

    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Quiz requires login
    if (file.fileType === "quiz") {
      const session = await getServerSession(authOptions);
      if (!session?.user?.email) {
        return NextResponse.json(
          { error: "You must be signed in to access quizzes", requireAuth: true },
          { status: 401 }
        );
      }
    }

    const session = await getServerSession(authOptions);
    let userId: number | null = null;
    let userEmail: string | null = null;

    if (session?.user?.email) {
      const user = await db.query.users.findFirst({
        where: eq(users.email, session.user.email),
      });
      if (user) {
        userId = user.id;
        userEmail = user.email;
      }
    }

    // Log download
    await db.insert(downloadLogs).values({
      fileId: file.id,
      userId,
      userEmail,
    });

    // Increment download count
    await db
      .update(files)
      .set({ downloadCount: sql`${files.downloadCount} + 1` })
      .where(eq(files.id, file.id));

    return NextResponse.json({
      success: true,
      downloadLink: file.driveDownloadLink,
      viewLink: file.driveViewLink,
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json({ error: "Failed to process download" }, { status: 500 });
  }
}

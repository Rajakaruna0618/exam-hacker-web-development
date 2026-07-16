import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/db";
import { users, files, downloadLogs, loginLogs } from "@/db/schema";
import { eq, count, sum, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, session.user.email),
    });

    if (!user?.isAdmin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [totalFiles] = await db.select({ count: count() }).from(files);
    const [totalDownloads] = await db.select({ count: count() }).from(downloadLogs);

    const fileStats = await db
      .select({ fileType: files.fileType, count: count() })
      .from(files)
      .groupBy(files.fileType);

    const [totalPdfDownloads] = await db
      .select({ total: sum(files.downloadCount) })
      .from(files)
      .where(eq(files.fileType, "pdf"));

    const [totalPaperDownloads] = await db
      .select({ total: sum(files.downloadCount) })
      .from(files)
      .where(eq(files.fileType, "paper"));

    const allUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));

    const allLoginLogs = await db
      .select()
      .from(loginLogs)
      .orderBy(desc(loginLogs.loginAt))
      .limit(200);

    const allFiles = await db
      .select()
      .from(files)
      .orderBy(desc(files.createdAt));

    return NextResponse.json({
      totalUsers: totalUsers.count,
      totalFiles: totalFiles.count,
      totalDownloads: totalDownloads.count,
      fileStats,
      pdfDownloads: totalPdfDownloads.total ?? 0,
      paperDownloads: totalPaperDownloads.total ?? 0,
      users: allUsers,
      loginLogs: allLoginLogs,
      files: allFiles,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

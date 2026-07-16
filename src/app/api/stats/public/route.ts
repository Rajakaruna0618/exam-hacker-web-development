import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, files } from "@/db/schema";
import { count, sum, eq } from "drizzle-orm";

export async function GET() {
  try {
    const [totalUsers] = await db.select({ count: count() }).from(users);

    const [pdfDownloads] = await db
      .select({ total: sum(files.downloadCount) })
      .from(files)
      .where(eq(files.fileType, "pdf"));

    const [paperDownloads] = await db
      .select({ total: sum(files.downloadCount) })
      .from(files)
      .where(eq(files.fileType, "paper"));

    return NextResponse.json({
      registeredUsers: totalUsers.count,
      pdfDownloads: Number(pdfDownloads.total ?? 0),
      paperDownloads: Number(paperDownloads.total ?? 0),
      totalDownloads: Number(pdfDownloads.total ?? 0) + Number(paperDownloads.total ?? 0),
    });
  } catch (error) {
    console.error("Public stats error:", error);
    return NextResponse.json({ registeredUsers: 0, pdfDownloads: 0, paperDownloads: 0, totalDownloads: 0 });
  }
}

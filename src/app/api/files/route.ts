import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { files } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    let query = db.query.files.findMany({
      orderBy: [desc(files.createdAt)],
    });

    if (type && ["pdf", "paper", "quiz"].includes(type)) {
      query = db.query.files.findMany({
        where: eq(files.fileType, type as "pdf" | "paper" | "quiz"),
        orderBy: [desc(files.createdAt)],
      });
    }

    const result = await query;
    return NextResponse.json(result);
  } catch (error) {
    console.error("Files fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch files" }, { status: 500 });
  }
}

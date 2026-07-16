import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/db";
import { files, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { uploadFileToDrive } from "@/lib/drive";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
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

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const fileType = formData.get("fileType") as "pdf" | "paper" | "quiz";

    if (!file || !title || !fileType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID!;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { fileId, viewLink, downloadLink } = await uploadFileToDrive(
      buffer,
      file.name,
      file.type || "application/pdf",
      folderId
    );

    const [newFile] = await db
      .insert(files)
      .values({
        title,
        description: description || null,
        fileType,
        driveFileId: fileId,
        driveViewLink: viewLink,
        driveDownloadLink: downloadLink,
        fileName: file.name,
        fileSize: file.size,
        uploadedBy: user.id,
      })
      .returning();

    return NextResponse.json({ success: true, file: newFile });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}

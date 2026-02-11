import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { progressPhotos } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import path from "path";
import fs from "fs/promises";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const photos = await db
    .select()
    .from(progressPhotos)
    .where(eq(progressPhotos.userId, session.user.id))
    .orderBy(desc(progressPhotos.date));

  return NextResponse.json(photos);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("photo") as File;
  const date = formData.get("date") as string;
  const notes = formData.get("notes") as string | null;

  if (!file || !date) {
    return NextResponse.json({ error: "photo and date required" }, { status: 400 });
  }

  // Create upload directory
  const uploadDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "photos",
    session.user.id
  );
  await fs.mkdir(uploadDir, { recursive: true });

  // Save file
  const timestamp = Date.now();
  const ext = file.name.split(".").pop() ?? "jpg";
  const filename = `${timestamp}.${ext}`;
  const filepath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filepath, buffer);

  const imagePath = `/uploads/photos/${session.user.id}/${filename}`;

  const [photo] = await db
    .insert(progressPhotos)
    .values({
      userId: session.user.id,
      imagePath,
      date,
      notes,
    })
    .returning();

  return NextResponse.json(photo, { status: 201 });
}

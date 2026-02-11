import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { personalRecords } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const records = await db
    .select()
    .from(personalRecords)
    .where(eq(personalRecords.userId, session.user.id))
    .orderBy(desc(personalRecords.date));

  return NextResponse.json(records);
}

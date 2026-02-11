import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { smokingLog } from "@/lib/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { z } from "zod/v4";

const createSmokingSchema = z.object({
  cigarettes: z.number().min(0),
  date: z.string(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const days = req.nextUrl.searchParams.get("days");
  const conditions = [eq(smokingLog.userId, session.user.id)];

  if (days) {
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days, 10));
    conditions.push(gte(smokingLog.date, since.toISOString().split("T")[0]));
  }

  const entries = await db
    .select()
    .from(smokingLog)
    .where(and(...conditions))
    .orderBy(desc(smokingLog.date));

  // Calculate streak: consecutive days with 0 cigarettes from today
  const allEntries = await db
    .select()
    .from(smokingLog)
    .where(eq(smokingLog.userId, session.user.id))
    .orderBy(desc(smokingLog.date));

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split("T")[0];
    const entry = allEntries.find((e) => e.date === dateStr);

    if (entry && entry.cigarettes === 0) {
      streak++;
    } else if (entry && entry.cigarettes > 0) {
      break;
    } else if (i === 0) {
      // No entry for today yet, don't count it
      continue;
    } else {
      break;
    }
  }

  return NextResponse.json({ entries, streak });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSmokingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // Upsert: update if entry exists for this date
  const existing = await db
    .select()
    .from(smokingLog)
    .where(
      and(
        eq(smokingLog.userId, session.user.id),
        eq(smokingLog.date, parsed.data.date)
      )
    );

  if (existing.length > 0) {
    await db
      .update(smokingLog)
      .set({
        cigarettes: parsed.data.cigarettes,
        notes: parsed.data.notes,
      })
      .where(eq(smokingLog.id, existing[0].id));
    return NextResponse.json(existing[0]);
  }

  const [entry] = await db
    .insert(smokingLog)
    .values({
      userId: session.user.id,
      cigarettes: parsed.data.cigarettes,
      date: parsed.data.date,
      notes: parsed.data.notes,
    })
    .returning();

  return NextResponse.json(entry, { status: 201 });
}

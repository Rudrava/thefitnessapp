import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { weightEntries } from "@/lib/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { z } from "zod/v4";

const createWeightSchema = z.object({
  weight: z.number().positive(),
  date: z.string(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const days = req.nextUrl.searchParams.get("days");
  const conditions = [eq(weightEntries.userId, session.user.id)];

  if (days) {
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days, 10));
    conditions.push(gte(weightEntries.date, since.toISOString().split("T")[0]));
  }

  const entries = await db
    .select()
    .from(weightEntries)
    .where(and(...conditions))
    .orderBy(desc(weightEntries.date));

  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createWeightSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const [entry] = await db
    .insert(weightEntries)
    .values({
      userId: session.user.id,
      weight: parsed.data.weight,
      date: parsed.data.date,
      notes: parsed.data.notes,
    })
    .returning();

  return NextResponse.json(entry, { status: 201 });
}

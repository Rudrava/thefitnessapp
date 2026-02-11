import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workouts, weightEntries, smokingLog } from "@/lib/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const month = req.nextUrl.searchParams.get("month"); // YYYY-MM
  if (!month) {
    return NextResponse.json({ error: "month required" }, { status: 400 });
  }

  const startDate = `${month}-01`;
  const [year, mon] = month.split("-").map(Number);
  const endDate = new Date(year, mon, 0).toISOString().split("T")[0]; // last day

  const userId = session.user.id;

  const [userWorkouts, userWeight, userSmoking] = await Promise.all([
    db
      .select({ id: workouts.id, name: workouts.name, date: workouts.date })
      .from(workouts)
      .where(
        and(
          eq(workouts.userId, userId),
          gte(workouts.date, startDate),
          lte(workouts.date, endDate)
        )
      ),
    db
      .select({ id: weightEntries.id, weight: weightEntries.weight, date: weightEntries.date })
      .from(weightEntries)
      .where(
        and(
          eq(weightEntries.userId, userId),
          gte(weightEntries.date, startDate),
          lte(weightEntries.date, endDate)
        )
      ),
    db
      .select({
        id: smokingLog.id,
        cigarettes: smokingLog.cigarettes,
        date: smokingLog.date,
      })
      .from(smokingLog)
      .where(
        and(
          eq(smokingLog.userId, userId),
          gte(smokingLog.date, startDate),
          lte(smokingLog.date, endDate)
        )
      ),
  ]);

  // Group by date
  const dateMap: Record<
    string,
    {
      workouts: { id: string; name: string }[];
      weight: number | null;
      cigarettes: number | null;
    }
  > = {};

  for (const w of userWorkouts) {
    if (!dateMap[w.date]) dateMap[w.date] = { workouts: [], weight: null, cigarettes: null };
    dateMap[w.date].workouts.push({ id: w.id, name: w.name });
  }

  for (const w of userWeight) {
    if (!dateMap[w.date]) dateMap[w.date] = { workouts: [], weight: null, cigarettes: null };
    dateMap[w.date].weight = w.weight;
  }

  for (const s of userSmoking) {
    if (!dateMap[s.date]) dateMap[s.date] = { workouts: [], weight: null, cigarettes: null };
    dateMap[s.date].cigarettes = s.cigarettes;
  }

  return NextResponse.json(dateMap);
}

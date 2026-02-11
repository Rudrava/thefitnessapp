import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  workouts,
  weightEntries,
  smokingLog,
  progressPhotos,
  personalRecords,
} from "@/lib/db/schema";
import { eq, desc, gte, and, count } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date(now);
  monthAgo.setDate(monthAgo.getDate() - 30);

  const weekStr = weekAgo.toISOString().split("T")[0];
  const monthStr = monthAgo.toISOString().split("T")[0];

  // Parallel queries
  const [
    workoutsThisWeek,
    workoutsThisMonth,
    latestWeight,
    previousWeight,
    recentWorkouts,
    smokingStreak,
    lastPhoto,
    prCount,
  ] = await Promise.all([
    // Workouts this week
    db
      .select({ count: count() })
      .from(workouts)
      .where(and(eq(workouts.userId, userId), gte(workouts.date, weekStr))),
    // Workouts this month
    db
      .select({ count: count() })
      .from(workouts)
      .where(and(eq(workouts.userId, userId), gte(workouts.date, monthStr))),
    // Latest weight
    db
      .select()
      .from(weightEntries)
      .where(eq(weightEntries.userId, userId))
      .orderBy(desc(weightEntries.date))
      .limit(1),
    // Previous weight
    db
      .select()
      .from(weightEntries)
      .where(eq(weightEntries.userId, userId))
      .orderBy(desc(weightEntries.date))
      .limit(2),
    // Recent workouts
    db.query.workouts.findMany({
      where: eq(workouts.userId, userId),
      orderBy: desc(workouts.date),
      limit: 5,
      with: { exercises: true },
    }),
    // Smoking streak
    (async () => {
      const entries = await db
        .select()
        .from(smokingLog)
        .where(eq(smokingLog.userId, userId))
        .orderBy(desc(smokingLog.date));

      let streak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = checkDate.toISOString().split("T")[0];
        const entry = entries.find((e) => e.date === dateStr);

        if (entry && entry.cigarettes === 0) {
          streak++;
        } else if (entry && entry.cigarettes > 0) {
          break;
        } else if (i === 0) {
          continue;
        } else {
          break;
        }
      }
      return streak;
    })(),
    // Last photo
    db
      .select()
      .from(progressPhotos)
      .where(eq(progressPhotos.userId, userId))
      .orderBy(desc(progressPhotos.date))
      .limit(1),
    // PR count
    db
      .select({ count: count() })
      .from(personalRecords)
      .where(eq(personalRecords.userId, userId)),
  ]);

  // Calculate workout streak
  const allWorkouts = await db
    .select({ date: workouts.date })
    .from(workouts)
    .where(eq(workouts.userId, userId))
    .orderBy(desc(workouts.date));

  let workoutStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const workoutDates = new Set(allWorkouts.map((w) => w.date));

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split("T")[0];

    if (workoutDates.has(dateStr)) {
      workoutStreak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  const currentWeight = latestWeight[0]?.weight ?? null;
  const prevWeight = previousWeight[1]?.weight ?? null;
  const weightTrend =
    currentWeight !== null && prevWeight !== null
      ? currentWeight - prevWeight
      : null;

  // Check if photo reminder needed (last photo > 14 days ago)
  const photoReminder =
    lastPhoto.length === 0 ||
    (Date.now() - new Date(lastPhoto[0].date).getTime()) / (1000 * 60 * 60 * 24) > 14;

  return NextResponse.json({
    workoutsThisWeek: workoutsThisWeek[0].count,
    workoutsThisMonth: workoutsThisMonth[0].count,
    currentWeight,
    weightTrend,
    smokingStreak,
    workoutStreak,
    recentWorkouts,
    prCount: prCount[0].count,
    photoReminder,
  });
}

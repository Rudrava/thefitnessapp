import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  workouts,
  workoutExercises,
  workoutSets,
  personalRecords,
} from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { z } from "zod/v4";

const createWorkoutSchema = z.object({
  name: z.string().min(1),
  date: z.string(),
  notes: z.string().optional(),
  exercises: z.array(
    z.object({
      exerciseId: z.string(),
      exerciseName: z.string(),
      order: z.number(),
      sets: z.array(
        z.object({
          setNumber: z.number(),
          reps: z.number().optional(),
          weight: z.number().optional(),
          completed: z.boolean().optional(),
        })
      ),
    })
  ),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userWorkouts = await db.query.workouts.findMany({
    where: eq(workouts.userId, session.user.id),
    orderBy: desc(workouts.date),
    with: {
      exercises: {
        with: { sets: true },
      },
    },
  });

  return NextResponse.json(userWorkouts);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createWorkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  // Create workout
  const [workout] = await db
    .insert(workouts)
    .values({
      userId: session.user.id,
      name: data.name,
      date: data.date,
      notes: data.notes,
      completedAt: now,
    })
    .returning();

  // Create exercises and sets
  const newPRs: { exerciseName: string; weight: number; reps: number }[] = [];

  for (const ex of data.exercises) {
    const [we] = await db
      .insert(workoutExercises)
      .values({
        workoutId: workout.id,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        order: ex.order,
      })
      .returning();

    for (const set of ex.sets) {
      await db.insert(workoutSets).values({
        workoutExerciseId: we.id,
        setNumber: set.setNumber,
        reps: set.reps,
        weight: set.weight,
        completed: set.completed ?? true,
      });
    }

    // Check for PRs
    const maxSet = ex.sets.reduce(
      (best, s) => {
        const vol = (s.weight ?? 0) * (s.reps ?? 0);
        return vol > best.vol ? { vol, weight: s.weight ?? 0, reps: s.reps ?? 0 } : best;
      },
      { vol: 0, weight: 0, reps: 0 }
    );

    if (maxSet.vol > 0) {
      const existing = await db.query.personalRecords.findFirst({
        where: and(
          eq(personalRecords.userId, session.user.id),
          eq(personalRecords.exerciseId, ex.exerciseId)
        ),
      });

      const existingVol = existing
        ? existing.weight * existing.reps
        : 0;

      if (maxSet.vol > existingVol) {
        if (existing) {
          await db
            .delete(personalRecords)
            .where(eq(personalRecords.id, existing.id));
        }
        await db.insert(personalRecords).values({
          userId: session.user.id,
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          weight: maxSet.weight,
          reps: maxSet.reps,
          date: data.date,
        });
        newPRs.push({
          exerciseName: ex.exerciseName,
          weight: maxSet.weight,
          reps: maxSet.reps,
        });
      }
    }
  }

  return NextResponse.json({ workout, newPRs }, { status: 201 });
}

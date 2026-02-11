import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workouts } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { z } from "zod";

const importSchema = z.array(
  z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
    workoutName: z.string().min(1, "Workout name is required"),
    duration: z.number().int().positive("Duration must be a positive integer").optional(),
    notes: z.string().optional(),
  })
);

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const result = importSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: 400 });
    }

    const userId = session.user.id;
    const data = result.data.map((entry) => ({
      userId,
      date: entry.date,
      name: entry.workoutName,
      duration: entry.duration,
      notes: entry.notes,
    }));

    if (data.length > 0) {
      await db.insert(workouts).values(data);
    }

    return NextResponse.json({ success: true, count: data.length });
  } catch (error) {
    console.error("Import error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

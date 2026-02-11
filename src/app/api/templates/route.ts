import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workoutTemplates, templateExercises } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod/v4";

const createTemplateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  exercises: z.array(
    z.object({
      exerciseId: z.string(),
      exerciseName: z.string(),
      order: z.number(),
      defaultSets: z.number().optional(),
      defaultReps: z.number().optional(),
      defaultWeight: z.number().optional(),
    })
  ),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const templates = await db.query.workoutTemplates.findMany({
    where: eq(workoutTemplates.userId, session.user.id),
    orderBy: desc(workoutTemplates.createdAt),
    with: { exercises: true },
  });

  return NextResponse.json(templates);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const data = parsed.data;

  const [template] = await db
    .insert(workoutTemplates)
    .values({
      userId: session.user.id,
      name: data.name,
      description: data.description,
    })
    .returning();

  for (const ex of data.exercises) {
    await db.insert(templateExercises).values({
      templateId: template.id,
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      order: ex.order,
      defaultSets: ex.defaultSets ?? 3,
      defaultReps: ex.defaultReps ?? 10,
      defaultWeight: ex.defaultWeight,
    });
  }

  return NextResponse.json(template, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  await db
    .delete(workoutTemplates)
    .where(eq(workoutTemplates.id, id));

  return NextResponse.json({ ok: true });
}

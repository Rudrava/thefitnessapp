import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, workouts, weightEntries, workoutExercises, workoutSets } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq, desc, gte } from "drizzle-orm";

// GET /api/trainer/clients/[clientId] - Get detailed client data
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ clientId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { clientId } = await params;
    const days = req.nextUrl.searchParams.get("days") || "30";

    // Calculate date range
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));
    const dateStr = daysAgo.toISOString().split("T")[0];

    // Get client info
    const client = await db.query.users.findFirst({
      where: eq(users.id, clientId),
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Get recent workouts with exercises
    const recentWorkouts = await db.query.workouts.findMany({
      where: eq(workouts.userId, clientId),
      orderBy: [desc(workouts.date)],
      limit: 20,
      with: {
        exercises: {
          with: {
            sets: true,
          },
        },
      },
    });

    // Get weight history
    const weightHistory = await db.query.weightEntries.findMany({
      where: eq(weightEntries.userId, clientId),
      orderBy: [desc(weightEntries.date)],
      limit: 30,
    });

    return NextResponse.json({
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        image: client.image,
      },
      workouts: recentWorkouts,
      weightHistory,
    });
  } catch (error) {
    console.error("Error fetching client data:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { trainerClients, users, workouts, weightEntries } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq, and, desc } from "drizzle-orm";

// GET /api/trainer/clients - List all clients for a trainer
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const trainerId = session.user.id;

    // Get all clients with their relationship data
    const clients = await db
      .select({
        id: trainerClients.id,
        clientId: users.id,
        clientName: users.name,
        clientEmail: users.email,
        clientImage: users.image,
        startDate: trainerClients.startDate,
        status: trainerClients.status,
      })
      .from(trainerClients)
      .innerJoin(users, eq(trainerClients.clientId, users.id))
      .where(eq(trainerClients.trainerId, trainerId));

    return NextResponse.json(clients);
  } catch (error) {
    console.error("Error fetching clients:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/trainer/clients - Add a new client
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const trainerId = session.user.id;
    const { clientEmail, startDate } = await req.json();

    // Find client by email
    const client = await db.query.users.findFirst({
      where: eq(users.email, clientEmail),
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Create trainer-client relationship
    const [relationship] = await db
      .insert(trainerClients)
      .values({
        trainerId,
        clientId: client.id,
        startDate: startDate || new Date().toISOString().split("T")[0],
        status: "active",
      })
      .returning();

    return NextResponse.json(relationship);
  } catch (error) {
    console.error("Error adding client:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientPayments, trainerClients } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const paymentSchema = z.object({
  trainerClientId: z.string(),
  amount: z.number().positive(),
  dueDate: z.string(),
  notes: z.string().optional(),
});

// GET /api/trainer/payments - Get all payments for trainer's clients
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const trainerId = session.user.id;
    const status = req.nextUrl.searchParams.get("status");

    // Get all trainer-client relationships
    const relationships = await db.query.trainerClients.findMany({
      where: eq(trainerClients.trainerId, trainerId),
    });

    const relationshipIds = relationships.map((r) => r.id);

    // Get payments for these relationships
    let paymentsQuery = db.query.clientPayments.findMany({
      with: {
        trainerClient: {
          with: {
            client: true,
          },
        },
      },
    });

    const allPayments = await paymentsQuery;

    // Filter by relationship IDs and optionally by status
    const payments = allPayments.filter((p) => {
      const matchesRelationship = relationshipIds.includes(p.trainerClientId);
      const matchesStatus = !status || p.status === status;
      return matchesRelationship && matchesStatus;
    });

    return NextResponse.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// POST /api/trainer/payments - Create a new payment record
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const result = paymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.format() }, { status: 400 });
    }

    const [payment] = await db
      .insert(clientPayments)
      .values({
        ...result.data,
        status: "pending",
      })
      .returning();

    return NextResponse.json(payment);
  } catch (error) {
    console.error("Error creating payment:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

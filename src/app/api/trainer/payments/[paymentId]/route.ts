import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientPayments } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";

// PATCH /api/trainer/payments/[paymentId] - Update payment status
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { status, paidDate } = await req.json();
    const { paymentId } = await params;

    const [updated] = await db
      .update(clientPayments)
      .set({
        status,
        paidDate: status === "paid" ? paidDate || new Date().toISOString().split("T")[0] : null,
      })
      .where(eq(clientPayments.id, paymentId))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating payment:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

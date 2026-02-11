"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

interface Payment {
    id: string;
    amount: number;
    dueDate: string;
    paidDate: string | null;
    status: string;
    notes: string | null;
    trainerClient: {
        client: {
            name: string;
            email: string;
        };
    };
}

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPayments = () => {
        fetch("/api/trainer/payments")
            .then((r) => r.json())
            .then((data) => {
                setPayments(data);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchPayments();
    }, []);

    const markAsPaid = async (paymentId: string) => {
        try {
            const res = await fetch(`/api/trainer/payments/${paymentId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "paid" }),
            });

            if (!res.ok) throw new Error();

            toast.success("Payment marked as paid");
            fetchPayments();
        } catch {
            toast.error("Failed to update payment");
        }
    };

    const pendingPayments = payments.filter((p) => p.status === "pending");
    const paidPayments = payments.filter((p) => p.status === "paid");
    const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalPaid = paidPayments.reduce((sum, p) => sum + p.amount, 0);

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Payment Tracking</h1>
                <p className="text-muted-foreground">Manage client payments and dues</p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingPayments.length}</div>
                        <p className="text-sm text-muted-foreground">
                            ${totalPending.toFixed(2)} due
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Paid This Month</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{paidPayments.length}</div>
                        <p className="text-sm text-muted-foreground">
                            ${totalPaid.toFixed(2)} received
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{payments.length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Payments Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Payments</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p className="text-muted-foreground">Loading...</p>
                    ) : payments.length === 0 ? (
                        <p className="text-muted-foreground text-center py-8">No payments recorded</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead>Paid Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{payment.trainerClient.client.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {payment.trainerClient.client.email}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            ${payment.amount.toFixed(2)}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(payment.dueDate).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            {payment.paidDate
                                                ? new Date(payment.paidDate).toLocaleDateString()
                                                : "-"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    payment.status === "paid"
                                                        ? "default"
                                                        : payment.status === "overdue"
                                                            ? "destructive"
                                                            : "secondary"
                                                }
                                            >
                                                {payment.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {payment.status === "pending" && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => markAsPaid(payment.id)}
                                                >
                                                    <Check className="h-4 w-4 mr-1" />
                                                    Mark Paid
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, Calendar, TrendingUp } from "lucide-react";

interface Client {
    id: string;
    clientId: string;
    clientName: string;
    clientEmail: string;
    startDate: string;
    status: string;
}

interface Payment {
    id: string;
    amount: number;
    dueDate: string;
    status: string;
    trainerClient: {
        client: {
            name: string;
        };
    };
}

export default function TrainerDashboard() {
    const [clients, setClients] = useState<Client[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch("/api/trainer/clients").then((r) => r.json()),
            fetch("/api/trainer/payments?status=pending").then((r) => r.json()),
        ]).then(([clientsData, paymentsData]) => {
            setClients(clientsData);
            setPayments(paymentsData);
            setLoading(false);
        });
    }, []);

    const activeClients = clients.filter((c) => c.status === "active").length;
    const pendingPayments = payments.filter((p) => p.status === "pending").length;
    const totalPending = payments
        .filter((p) => p.status === "pending")
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Trainer Dashboard</h1>
                <p className="text-muted-foreground">Manage your clients and track progress</p>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeClients}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingPayments}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Amount Due</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${totalPending.toFixed(2)}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{clients.length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Clients List */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Your Clients</CardTitle>
                    <Link href="/trainer/clients/add">
                        <Button>Add Client</Button>
                    </Link>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p className="text-muted-foreground">Loading...</p>
                    ) : clients.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground mb-4">No clients yet</p>
                            <Link href="/trainer/clients/add">
                                <Button>Add Your First Client</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {clients.map((client) => (
                                <Link
                                    key={client.id}
                                    href={`/trainer/clients/${client.clientId}`}
                                    className="block"
                                >
                                    <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent transition-colors">
                                        <div>
                                            <p className="font-medium">{client.clientName}</p>
                                            <p className="text-sm text-muted-foreground">{client.clientEmail}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge variant={client.status === "active" ? "default" : "secondary"}>
                                                {client.status}
                                            </Badge>
                                            <span className="text-sm text-muted-foreground">
                                                Since {new Date(client.startDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Upcoming Payments */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Pending Payments</CardTitle>
                    <Link href="/trainer/payments">
                        <Button variant="outline">View All</Button>
                    </Link>
                </CardHeader>
                <CardContent>
                    {payments.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">No pending payments</p>
                    ) : (
                        <div className="space-y-2">
                            {payments.slice(0, 5).map((payment) => (
                                <div
                                    key={payment.id}
                                    className="flex items-center justify-between p-3 rounded-lg border"
                                >
                                    <div>
                                        <p className="font-medium">{payment.trainerClient.client.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            Due: {new Date(payment.dueDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">${payment.amount.toFixed(2)}</p>
                                        <Badge variant="outline">{payment.status}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

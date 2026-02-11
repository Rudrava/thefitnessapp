"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { WeightChart } from "@/components/weight/weight-chart";
import { Calendar, TrendingDown, Dumbbell } from "lucide-react";

interface ClientData {
    client: {
        id: string;
        name: string;
        email: string;
    };
    workouts: any[];
    weightHistory: any[];
}

export default function ClientDetailPage() {
    const params = useParams();
    const clientId = params.clientId as string;
    const [data, setData] = useState<ClientData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (clientId) {
            fetch(`/api/trainer/clients/${clientId}`)
                .then((r) => {
                    if (!r.ok) {
                        throw new Error(`HTTP error! status: ${r.status}`);
                    }
                    return r.json();
                })
                .then((data) => {
                    console.log("Client data received:", data);
                    setData(data);
                    setLoading(false);
                })
                .catch((error) => {
                    console.error("Error fetching client data:", error);
                    setLoading(false);
                });
        }
    }, [clientId]);

    if (loading) {
        return <div className="container mx-auto p-6">Loading...</div>;
    }

    if (!data) {
        return <div className="container mx-auto p-6">Client not found</div>;
    }

    const latestWeight = data.weightHistory?.[0];
    const previousWeight = data.weightHistory?.[1];
    const weightChange = latestWeight && previousWeight
        ? latestWeight.weight - previousWeight.weight
        : null;

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">{data.client.name}</h1>
                <p className="text-muted-foreground">{data.client.email}</p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Current Weight
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {latestWeight ? `${latestWeight.weight} kg` : "No data"}
                        </div>
                        {weightChange !== null && (
                            <p className={`text-sm ${weightChange > 0 ? "text-red-500" : "text-green-500"}`}>
                                {weightChange > 0 ? "+" : ""}{weightChange.toFixed(1)} kg
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Workouts
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.workouts?.length || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Weight Entries
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.weightHistory?.length || 0}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="workouts" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="workouts">Workouts</TabsTrigger>
                    <TabsTrigger value="weight">Weight Progress</TabsTrigger>
                    <TabsTrigger value="plan">Workout Plan</TabsTrigger>
                </TabsList>

                <TabsContent value="workouts" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Workouts</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {!data.workouts || data.workouts.length === 0 ? (
                                <p className="text-muted-foreground text-center py-8">No workouts yet</p>
                            ) : (
                                <div className="space-y-3">
                                    {data.workouts.map((workout) => (
                                        <div key={workout.id} className="p-4 rounded-lg border">
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-medium">{workout.name}</h3>
                                                <span className="text-sm text-muted-foreground">
                                                    {new Date(workout.date).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-1">
                                                {workout.exercises.map((ex: any, i: number) => (
                                                    <Badge key={i} variant="secondary">
                                                        {ex.exerciseName} ({ex.sets.length} sets)
                                                    </Badge>
                                                ))}
                                            </div>
                                            {workout.duration && (
                                                <p className="text-sm text-muted-foreground mt-2">
                                                    Duration: {workout.duration} min
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="weight">
                    <Card>
                        <CardHeader>
                            <CardTitle>Weight Progress</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {!data.weightHistory || data.weightHistory.length === 0 ? (
                                <p className="text-muted-foreground text-center py-8">No weight data</p>
                            ) : (
                                <WeightChart entries={data.weightHistory} />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="plan">
                    <Card>
                        <CardHeader>
                            <CardTitle>Assigned Workout Plans</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground text-center py-8">
                                Coming soon: Assign workout templates to your client
                            </p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

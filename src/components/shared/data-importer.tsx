"use client";

import * as React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { Upload, FileDown } from "lucide-react";

type ImportType = "weight" | "workouts";

interface DataImporterProps {
    type: ImportType;
    onImport: () => void;
    trigger?: React.ReactNode;
}

export function DataImporter({ type, onImport, trigger }: DataImporterProps) {
    const [open, setOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("manual");
    const [csvData, setCsvData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Manual Entry Form State
    const [date, setDate] = useState("");
    const [weight, setWeight] = useState("");
    const [workoutName, setWorkoutName] = useState("");
    const [duration, setDuration] = useState("");
    const [notes, setNotes] = useState("");

    const parseCSV = (content: string) => {
        try {
            const lines = content.split("\n").filter((l) => l.trim() !== "");
            if (lines.length < 2) {
                toast.error("CSV file is empty or missing headers");
                return;
            }

            const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
            const data = lines.slice(1).map((line) => {
                const values = line.split(",").map((v) => v.trim());
                const entry: any = {};
                headers.forEach((h, i) => {
                    if (h === "date") entry.date = values[i];
                    if (type === "weight") {
                        if (h === "weight") entry.weight = parseFloat(values[i]);
                        if (h === "notes") entry.notes = values[i];
                    } else {
                        if (h === "name" || h === "workoutname") entry.workoutName = values[i];
                        if (h === "duration") entry.duration = parseInt(values[i]) || 0;
                        if (h === "notes") entry.notes = values[i];
                    }
                });
                return entry;
            });

            // Basic Validation
            const validData = data.filter((d) => {
                if (!d.date) return false;
                if (type === "weight" && (!d.weight || isNaN(d.weight))) return false;
                if (type === "workouts" && !d.workoutName) return false;
                return true;
            });

            if (validData.length === 0) {
                toast.error("No valid entries found in CSV");
            } else {
                setCsvData(validData);
                toast.success(`Parsed ${validData.length} valid entries`);
            }
        } catch {
            toast.error("Failed to parse CSV");
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            parseCSV(text);
        };
        reader.readAsText(file);
    };

    const downloadTemplate = () => {
        let content = "";
        if (type === "weight") {
            content = "date,weight,notes\n2023-01-01,70.5,Morning weigh-in";
        } else {
            content = "date,workoutName,duration,notes\n2023-01-01,Upper Body,45,Felt strong";
        }
        const blob = new Blob([content], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${type}_template.csv`;
        a.click();
    };

    const submitManual = async () => {
        if (!date) {
            toast.error("Date is required");
            return;
        }
        const payload = type === "weight"
            ? [{ date, weight: parseFloat(weight), notes }]
            : [{ date, workoutName, duration: parseInt(duration) || 0, notes }];

        await sendData(payload);
    };

    const submitCSV = async () => {
        if (csvData.length === 0) return;
        await sendData(csvData);
    };

    const sendData = async (data: any[]) => {
        setLoading(true);
        try {
            const endpoint = type === "weight" ? "/api/import/weight" : "/api/import/workouts";
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error();

            const json = await res.json();
            toast.success(`Successfully imported ${json.count} entries`);
            setOpen(false);

            // Reset form
            setCsvData([]);
            setDate("");
            setWeight("");
            setWorkoutName("");
            setDuration("");
            setNotes("");

            onImport();
        } catch {
            toast.error("Failed to import data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="outline">
                        <Upload className="mr-2 h-4 w-4" /> Import Data
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Import {type === "weight" ? "Weight" : "Workout"} Data</DialogTitle>
                    <DialogDescription>
                        Add historical data manually or upload a CSV file.
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                        <TabsTrigger value="csv">CSV Upload</TabsTrigger>
                    </TabsList>

                    <TabsContent value="manual" className="space-y-4 py-4">
                        <div className="grid gap-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="date">Date</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                    />
                                </div>
                                {type === "weight" ? (
                                    <div className="space-y-2">
                                        <Label htmlFor="weight">Weight (kg)</Label>
                                        <Input
                                            id="weight"
                                            type="number"
                                            step="0.1"
                                            value={weight}
                                            onChange={(e) => setWeight(e.target.value)}
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <Label htmlFor="duration">Duration (min)</Label>
                                        <Input
                                            id="duration"
                                            type="number"
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>

                            {type === "workouts" && (
                                <div className="space-y-2">
                                    <Label htmlFor="name">Workout Name</Label>
                                    <Input
                                        id="name"
                                        value={workoutName}
                                        onChange={(e) => setWorkoutName(e.target.value)}
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    value={notes}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
                                />
                            </div>

                            <Button onClick={submitManual} disabled={loading}>
                                {loading ? "Saving..." : "Save Entry"}
                            </Button>
                        </div>
                    </TabsContent>

                    <TabsContent value="csv" className="space-y-4 py-4">
                        <div className="flex items-center gap-4">
                            <Input
                                type="file"
                                accept=".csv"
                                onChange={handleFileUpload}
                                className="flex-1"
                            />
                            <Button variant="outline" size="icon" onClick={downloadTemplate} title="Download Template">
                                <FileDown className="h-4 w-4" />
                            </Button>
                        </div>

                        {csvData.length > 0 && (
                            <div className="rounded-md border max-h-[200px] overflow-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            {type === "weight" ? (
                                                <TableHead>Weight</TableHead>
                                            ) : (
                                                <>
                                                    <TableHead>Name</TableHead>
                                                    <TableHead>Duration</TableHead>
                                                </>
                                            )}
                                            <TableHead>Notes</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {csvData.slice(0, 5).map((row, i) => (
                                            <TableRow key={i}>
                                                <TableCell>{row.date}</TableCell>
                                                {type === "weight" ? (
                                                    <TableCell>{row.weight}</TableCell>
                                                ) : (
                                                    <>
                                                        <TableCell>{row.workoutName}</TableCell>
                                                        <TableCell>{row.duration}</TableCell>
                                                    </>
                                                )}
                                                <TableCell>{row.notes}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                {csvData.length > 5 && (
                                    <p className="text-xs text-center p-2 text-muted-foreground">
                                        ...and {csvData.length - 5} more rows
                                    </p>
                                )}
                            </div>
                        )}

                        <Button onClick={submitCSV} disabled={loading || csvData.length === 0} className="w-full">
                            {loading ? "Importing..." : `Import ${csvData.length} Entries`}
                        </Button>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

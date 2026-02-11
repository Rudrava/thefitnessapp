import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DebugPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-2xl font-bold mb-4">Session Debug</h1>
            <div className="bg-muted p-4 rounded-lg">
                <pre className="text-sm overflow-auto">
                    {JSON.stringify(session, null, 2)}
                </pre>
            </div>
            <div className="mt-4 space-y-2">
                <p><strong>User ID:</strong> {session.user.id}</p>
                <p><strong>Email:</strong> {session.user.email}</p>
                <p><strong>Name:</strong> {session.user.name}</p>
                <p><strong>Role:</strong> {session.user.role || "NOT SET"}</p>
            </div>
            {!session.user.role && (
                <div className="mt-4 p-4 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                    <p className="font-bold">⚠️ Role is not set!</p>
                    <p className="mt-2">Please log out and log back in to get your role in the session.</p>
                </div>
            )}
        </div>
    );
}

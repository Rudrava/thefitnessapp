import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { TrainerHeader } from "@/components/trainer/trainer-header";

export default async function TrainerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    // Check if user is a trainer
    if (session.user.role !== "trainer") {
        redirect("/dashboard");
    }

    return (
        <div className="min-h-screen">
            <TrainerHeader
                userName={session.user.name}
                userEmail={session.user.email}
                userImage={session.user.image}
            />
            {children}
        </div>
    );
}

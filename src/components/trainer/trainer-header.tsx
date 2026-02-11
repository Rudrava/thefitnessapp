"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { signOut } from "next-auth/react";

interface TrainerHeaderProps {
    userName?: string | null;
    userEmail?: string | null;
    userImage?: string | null;
}

export function TrainerHeader({ userName, userEmail, userImage }: TrainerHeaderProps) {
    return (
        <div className="border-b">
            <div className="container mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <h2 className="text-xl font-semibold">Trainer Dashboard</h2>
                        <nav className="flex gap-4">
                            <Link href="/trainer" className="text-sm hover:underline">
                                Dashboard
                            </Link>
                            <Link href="/trainer/payments" className="text-sm hover:underline">
                                Payments
                            </Link>
                            <Link href="/dashboard" className="text-sm hover:underline">
                                Client View
                            </Link>
                        </nav>
                    </div>

                    {/* User Profile Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={userImage ?? undefined} alt={userName ?? ""} />
                                    <AvatarFallback>
                                        {userName?.charAt(0)?.toUpperCase() ?? "T"}
                                    </AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <div className="flex items-center justify-start gap-2 p-2">
                                <div className="flex flex-col space-y-1 leading-none">
                                    {userName && <p className="font-medium">{userName}</p>}
                                    {userEmail && (
                                        <p className="text-xs text-muted-foreground">{userEmail}</p>
                                    )}
                                </div>
                            </div>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href="/dashboard" className="cursor-pointer">
                                    Client View
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/trainer" className="cursor-pointer">
                                    Trainer Dashboard
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => signOut({ callbackUrl: "/login" })}
                            >
                                Sign out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
}

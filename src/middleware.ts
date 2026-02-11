import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Temporarily disable middleware to avoid Edge Runtime issues
  // Role checking will be done server-side in layouts instead
  return NextResponse.next();
}

export const config = {
  matcher: ["/trainer/:path*", "/dashboard"],
};

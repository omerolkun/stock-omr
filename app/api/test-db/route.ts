import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { listStaff } from "@/lib/staff";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ success: false }, { status: 401 });
    if (user.role !== "OWNER") {
      return NextResponse.json({ success: false }, { status: 403 });
    }
    const users = await listStaff();

    return NextResponse.json({
      success: true,
      message: "Database connection successful!",
      users,
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Database error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 }
    );
  }
}

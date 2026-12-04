import { NextResponse } from "next/server";
import { verifyAdminSession, isReadOnlyFilesystem } from "@/lib/adminAuth";

export async function GET() {
  const authenticated = await verifyAdminSession();
  return NextResponse.json(
    {
      authenticated,
      readOnly: isReadOnlyFilesystem(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

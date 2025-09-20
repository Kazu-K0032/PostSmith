import { NextRequest } from "next/server";
import { SchedulesController } from "./_server/utils";

// 動的レンダリングを強制
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  return SchedulesController.get(request);
}

export async function PUT(request: NextRequest) {
  return SchedulesController.put(request);
}

export async function DELETE(request: NextRequest) {
  return SchedulesController.del(request);
}

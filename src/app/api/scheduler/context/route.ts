import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";
import { BaseController } from "../../_server/utils/controller-base";
import { AuthResult } from "../../_server/utils/apiUtils";

// 動的レンダリングを強制（
export const dynamic = "force-dynamic";

type Context = "X_POSTS" | "BOT_SYSTEM" | "BOT_AI";

function isAllowedContext(v: unknown): v is Context {
  return v === "X_POSTS" || v === "BOT_SYSTEM" || v === "BOT_AI";
}

class UserContextSchedulesController extends BaseController {
  static async get(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const { searchParams } = new URL(req.url);
        const contextParam = searchParams.get("context");
        if (!isAllowedContext(contextParam)) {
          throw new Error("context が不正です");
        }

        const userId = await getUserIdFromFirebaseUid(auth.uid);
        const schedule = await prisma.userContextSchedule.findUnique({
          where: {
            userId_context: {
              userId,
              context: contextParam,
            },
          },
          select: {
            id: true,
            context: true,
            frequency: true,
            scheduleTime: true,
            scheduleDay: true,
            scheduleMinute: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        return { schedule };
      },
    );
  }

  static async upsert(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const body = await req.json();
        const { context, frequency, time, dayOfWeek } = body ?? {};

        if (!isAllowedContext(context)) {
          throw new Error("context が不正です");
        }
        if (!frequency || !time) {
          throw new Error("frequency と time は必須です");
        }

        const userId = await getUserIdFromFirebaseUid(auth.uid);

        // 毎時の場合は分のみを保存（UI では HH:mm を受け取り、HH は 00 固定の前提）
        const scheduleMinute =
          typeof frequency === "string" && frequency.toLowerCase() === "hourly"
            ? (() => {
                const mm = String(time).split(":")[1] ?? "0";
                const n = Number(mm);
                return Number.isFinite(n) ? n : 0;
              })()
            : null;

        const saved = await prisma.userContextSchedule.upsert({
          where: {
            userId_context: {
              userId,
              context,
            },
          },
          create: {
            userId,
            context,
            frequency,
            scheduleTime: time,
            scheduleDay: dayOfWeek ?? null,
            scheduleMinute,
          },
          update: {
            frequency,
            scheduleTime: time,
            scheduleDay: dayOfWeek ?? null,
            scheduleMinute,
          },
          select: {
            id: true,
            context: true,
            frequency: true,
            scheduleTime: true,
            scheduleDay: true,
            scheduleMinute: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        return { schedule: saved };
      },
    );
  }
}

export async function GET(request: NextRequest) {
  return UserContextSchedulesController.get(request);
}

export async function POST(request: NextRequest) {
  return UserContextSchedulesController.upsert(request);
}

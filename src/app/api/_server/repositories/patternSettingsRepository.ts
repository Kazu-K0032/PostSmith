import { prisma } from "@/lib/prisma";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";

export class PatternSettingsRepository {
  async upsertAiPatternSetting(
    firebaseUid: string,
    params: {
      requirementsSummary: string;
      requirementsDetail: string;
      tags?: string[];
    },
  ) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);
    const saved = await prisma.aiPatternSetting.upsert({
      where: { userId },
      create: {
        userId,
        requirementsSummary: params.requirementsSummary,
        requirementsDetail: params.requirementsDetail,
        tags: params.tags ?? [],
      },
      update: {
        requirementsSummary: params.requirementsSummary,
        requirementsDetail: params.requirementsDetail,
        tags: params.tags ?? [],
      },
      select: {
        id: true,
        requirementsSummary: true,
        requirementsDetail: true,
        tags: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return saved;
  }

  async getAiPatternSetting(firebaseUid: string) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);
    return prisma.aiPatternSetting.findUnique({
      where: { userId },
      select: {
        id: true,
        requirementsSummary: true,
        requirementsDetail: true,
        tags: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async upsertSystemPatternSetting(
    firebaseUid: string,
    params: { patternType: string; words?: string[] },
  ) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);
    const saved = await prisma.systemPatternSetting.upsert({
      where: { userId },
      create: {
        userId,
        patternType: params.patternType,
        words: params.words ?? [],
      },
      update: {
        patternType: params.patternType,
        words: params.words ?? [],
      },
      select: {
        id: true,
        patternType: true,
        words: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return saved;
  }

  async getSystemPatternSetting(firebaseUid: string) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);
    return prisma.systemPatternSetting.findUnique({
      where: { userId },
      select: {
        id: true,
        patternType: true,
        words: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}

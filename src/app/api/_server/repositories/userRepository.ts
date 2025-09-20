import { prisma } from "@/lib/prisma";
import type { User } from "@prisma/client";

export interface CreateUserData {
  firebaseUid: string;
  email: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}

export interface UpdateUserData {
  displayName?: string;
  avatarUrl?: string;
}

export class UserRepository {
  /**
   * ユーザーを作成または更新
   */
  async createOrUpdateUser(data: CreateUserData): Promise<User> {
    const existingUser = await this.findByFirebaseUidOrEmail(
      data.firebaseUid,
      data.email,
    );

    if (existingUser) {
      // 既存のユーザーが存在する場合は更新
      return await this.update(existingUser.firebaseUid, {
        displayName: data.displayName || existingUser.displayName || undefined,
        avatarUrl: data.avatarUrl || existingUser.avatarUrl || undefined,
      });
    }

    // 新規ユーザー作成
    return await this.create(data);
  }

  /**
   * ユーザーを作成
   */
  async create(data: CreateUserData): Promise<User> {
    return await prisma.user.create({
      data,
    });
  }

  /**
   * ユーザーを更新
   */
  async update(firebaseUid: string, data: UpdateUserData): Promise<User> {
    return await prisma.user.update({
      where: { firebaseUid },
      data,
    });
  }

  /**
   * ユーザーを削除
   */
  async delete(firebaseUid: string): Promise<User> {
    return await prisma.user.delete({
      where: { firebaseUid },
    });
  }

  /**
   * ユーザーを取得
   */
  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { firebaseUid },
    });
  }

  /**
   * ユーザーを取得（Firebase UIDまたはメールアドレスで）
   */
  async findByFirebaseUidOrEmail(
    firebaseUid: string,
    email: string,
  ): Promise<User | null> {
    return await prisma.user.findFirst({
      where: {
        OR: [{ firebaseUid }, { email }],
      },
    });
  }

  /**
   * ユーザーが存在するかチェック
   */
  async exists(firebaseUid: string): Promise<boolean> {
    const user = await this.findByFirebaseUid(firebaseUid);
    return user !== null;
  }
}

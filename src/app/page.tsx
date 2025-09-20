import { redirect } from "next/navigation";
import { verifySessionFromCookies } from "@/lib/firebase/session";
import { DEFAULT_PAGE_CONFIG } from "@/constants/global";

// 動的レンダリングを強制
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const decoded = await verifySessionFromCookies();
  // 有効なセッションがある場合はデフォルトページにリダイレクト
  if (decoded) {
    redirect(DEFAULT_PAGE_CONFIG.path);
  }
  // セッションが無効な場合はログインページにリダイレクト
  redirect("/login");
}

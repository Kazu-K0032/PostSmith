import Link from "next/link";
import { CONTENT_CONFIG } from "@/constants/global";

export default function NotFound() {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-black">404</h1>
        <p className="mt-4 text-xl text-gray-700">
          お探しのページは見つかりませんでした
        </p>
        <Link
          href={CONTENT_CONFIG.HOME.path}
          className="mt-6 inline-block rounded bg-blue-600 px-6 py-2 text-white shadow transition hover:bg-blue-700"
        >
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}

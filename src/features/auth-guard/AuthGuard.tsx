import { redirect } from "next/navigation";
import { verifySessionFromCookies } from "@/lib/firebase/session";
import { CONTENT_CONFIG } from "@/constants/global";

export interface AuthGuardProps {
  children: React.ReactNode;
}

export default async function AuthGuard({ children }: AuthGuardProps) {
  const decoded = await verifySessionFromCookies();
  if (!decoded) {
    redirect(CONTENT_CONFIG.LOGIN.path);
  }
  return <>{children}</>;
}

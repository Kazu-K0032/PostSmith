import { Inter } from "next/font/google";
import { Noto_Sans_JP } from "next/font/google";

export const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
});

export const inter = Inter({ subsets: ["latin", "latin-ext"] });

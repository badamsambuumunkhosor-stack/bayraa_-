import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bayrtsetseg — The Bridge Between Us",
  description: "An original winter bridge, interactive town, and a thoughtful invitation to plan a meeting together.",
  robots: { index: false, follow: false, nocache: true },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}</body></html>;
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { theme } from "@/lib/theme";
import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { VisitTracker } from "@/components/VisitTracker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Dynamic (not a static `metadata` export) so the browser tab title tracks
// whatever name is set in Admin -> Settings. A static export here was why
// renaming the contest in the admin console looked like it "didn't take" —
// the tab title never read the database at all.
export async function generateMetadata(): Promise<Metadata> {
  const contest = await prisma.contest.findFirst({ orderBy: { startsAt: "desc" } });
  const name = contest?.name ?? "Pet Photo Contest";
  return {
    title: `${name} — ${theme.org.name}`,
    description: `Enter your pet, vote for your favorites, and help ${theme.org.name} raise funds for pets in need.`,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <VisitTracker />
        <Nav />
        {children}
      </body>
    </html>
  );
}

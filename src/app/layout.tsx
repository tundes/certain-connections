import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DashboardShell } from "./components/dashboard-shell";
import { ChurchNetworkProvider } from "./members/member-store";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Church Network | Membership Administration",
  description:
    "An administrative overview of members, regions, and local churches.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ChurchNetworkProvider>
          <DashboardShell>{children}</DashboardShell>
        </ChurchNetworkProvider>
      </body>
    </html>
  );
}

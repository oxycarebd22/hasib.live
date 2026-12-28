import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL("https://hasib.live"),
  title: {
    default: "hasib.live — Cybersecurity Research & Engineering",
    template: "%s | hasib.live",
  },
  description:
    "Cybersecurity research, web application and network penetration testing, vulnerability assessment, and custom security tool development.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>{children}</body>
    </html>
  );
}
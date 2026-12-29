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

import { ServiceWorkerRegistrar } from "@/components/sw-registrar";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";
import { Toaster } from "@/components/ui/toaster";
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <head>
        <link rel="icon" href="/favicon.svg" sizes="any" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#22d3ee" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="hasib.live" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
      </head>
      <body>
        {children}
        <ServiceWorkerRegistrar />
        <PWAInstallPrompt />
        <Toaster />
        <KeyboardShortcuts />
      </body>
    </html>
  );
}
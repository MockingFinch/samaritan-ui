import type { Metadata } from "next";
import {
  Chakra_Petch,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Share_Tech_Mono,
} from "next/font/google";
import { ConfigProvider } from "@/design-system/context/ConfigProvider";
import "./globals.css";

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sam-display",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sam-sans",
  display: "swap",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-sam-mono",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sam-telemetry",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAMARITAN DESIGN SYSTEM // Complete React & Next.js Component Library",
  description:
    "Production-grade Ant-Design-scale React component library crafted with Samaritan's clinical/obsidian institutional aesthetic and 120fps Framer Motion physics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-sam-theme="clinical"
      className={`${chakraPetch.variable} ${ibmPlexSans.variable} ${shareTechMono.variable} ${ibmPlexMono.variable}`}
    >
      <body className="sam-font-sans antialiased selection:bg-[#E5161B] selection:text-white">
        <ConfigProvider defaultTheme="clinical" syncDocument>
          {children}
        </ConfigProvider>
      </body>
    </html>
  );
}

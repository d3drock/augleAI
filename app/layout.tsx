import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Same three families as the Augle editorial site.
const sans = Inter_Tight({ variable: "--f-sans", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--f-serif", weight: "400", style: ["normal", "italic"], subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--f-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Augle AI — Everything Augle can see",
  description: "Computer vision for industrial automation, mapped as a constellation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

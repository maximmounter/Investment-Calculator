import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "InvestPlan: Canadian index fund planner",
  description: "See what your money could become with Canadian index ETFs. Plan your TFSA, RRSP or FHSA, compare 44 funds, and ask an AI advisor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

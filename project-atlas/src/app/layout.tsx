import type { Metadata } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/public-sans";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlas — Personal Investment Committee",
  description: "Transparent, evidence-led investment decision modelling for educational use.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VibeTiming by Zinx — Tiny Games While Code Runs",
  description: "Play tiny pixel games while your code runs. Open source, no account, and no cloud save.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

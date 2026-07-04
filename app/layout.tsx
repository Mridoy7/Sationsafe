import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StationSafe",
  description: "Petrol station incident and loss prevention platform"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

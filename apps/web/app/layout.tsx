import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "IExchange — Used Apple products in Bangalore",
    template: "%s · IExchange",
  },
  description:
    "Buy and sell used iPhones, MacBooks, iPads, Apple Watch and AirPods in Bangalore. Verified sellers with battery health and Activation Lock status on every listing.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

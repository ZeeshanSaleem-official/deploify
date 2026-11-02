import type { Metadata } from "next";
import { Outfit, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import ConfirmAction from "@/components/ConfirmAction";
import FeedBack from "@/components/FeedBack";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  display: "swap",
  variable: "--font-outfit",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: {
    default: "Deploify | Your go to cloud deployment solution",
    template: "%s | Deploify",
  },
  description: "Deploify is a platform that helps you deploy your web applications to the internet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.className} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black">

        <Toaster position="top-right" richColors />
        <ConfirmAction />
        <FeedBack />

        {children}

      </body>

    </html>
  );
}
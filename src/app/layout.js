import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./sweetalert2-custom.css";
import Providers from "./Providers";
import BottomNavWrapper from "@/components/BottomNavWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "insitu",
  description: "insitu is a smart and referral platform where users can invest securely, earn daily profits, and grow income through a multi-level referral system.",
  icons: {
    icon: "/fav1.png",
    shortcut: "/fav1.png",
    apple: "/fav1.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable}  antialiased`}
      >
        <Providers>
          {children}
          <BottomNavWrapper />
        </Providers>
      </body>
    </html>
  );
}

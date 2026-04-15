import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "@/styles/globals.css";

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://quiz.absent.love"),
  title: "absent — Personal Growth Quiz",
  description: "Take a 3-minute quiz and get your personalized plan",
  openGraph: {
    title: "absent — Personal Growth Quiz",
    description: "Take a 3-minute quiz and get your personalized plan",
    siteName: "absent.love",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "absent — Personal Growth Quiz",
    description: "Take a 3-minute quiz and get your personalized plan",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={sora.variable}>
      <body>
        <div className="desktop-glow" />
        {children}
      </body>
    </html>
  );
}

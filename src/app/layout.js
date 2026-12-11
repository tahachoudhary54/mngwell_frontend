import { Inter_Tight, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MuiThemeProvider } from "@/components/theme/MuiThemeProvider";
import { SplashScreen } from "@/components/layout/SplashScreen";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "MngWell — Know what matters. Do what's next.",
  description:
    "Your documents, assets, and responsibilities — organized, understood, and always within reach.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F8F9FC] text-[#071A42]">
        <MuiThemeProvider>
          <SplashScreen />
          {children}
        </MuiThemeProvider>
      </body>
    </html>
  );
}


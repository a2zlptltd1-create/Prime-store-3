import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { Preloader } from "@/components/preloader";
import { StoreProviders } from "@/components/store-providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "PrimeStore — Premium Fashion, Footwear & Beauty",
  description:
    "PrimeStore is a premium destination for designer clothing, luxury footwear, and high-end cosmetics. Discover curated collections with elegant craftsmanship.",
  keywords: [
    "PrimeStore",
    "luxury fashion",
    "designer clothes",
    "premium shoes",
    "luxury cosmetics",
    "beauty",
    "online shopping",
  ],
  authors: [{ name: "PrimeStore" }],
  icons: {
    icon: "/primestore-icon.svg",
    shortcut: "/primestore-icon.svg",
    apple: "/primestore-icon.svg",
  },
  openGraph: {
    title: "PrimeStore — Premium Fashion, Footwear & Beauty",
    description:
      "Discover designer clothing, luxury footwear, and high-end cosmetics at PrimeStore.",
    siteName: "PrimeStore",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <StoreProviders>
            <Preloader />
            {children}
            <Toaster />
            <SonnerToaster position="top-center" richColors />
          </StoreProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}

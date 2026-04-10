import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
    display: "swap",
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    metadataBase: new URL("https://bichoba-erp.local"),
    title: {
        default: "Bichoba ERP",
        template: "%s | Bichoba ERP",
    },
    description: "Smart inventory, orders, and finance in one workspace.",
    applicationName: "Bichoba ERP",
    keywords: [
        "ERP",
        "inventory",
        "orders",
        "finance",
        "dashboard",
        "business management",
    ],
    authors: [{ name: "Bichoba ERP" }],
    creator: "Bichoba ERP",
    publisher: "Bichoba ERP",
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    openGraph: {
        title: "Bichoba ERP",
        description: "Smart inventory, orders, and finance in one workspace.",
        siteName: "Bichoba ERP",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Bichoba ERP",
        description: "Smart inventory, orders, and finance in one workspace.",
    },
};

export const viewport: Viewport = {
    themeColor: "#020617",
    colorScheme: "dark",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <body className="min-h-full bg-slate-950 text-white">
        <div className="relative flex min-h-screen flex-col">
            {children}
        </div>
        </body>
        </html>
    );
}
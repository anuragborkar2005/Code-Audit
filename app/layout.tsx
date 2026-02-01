import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/provider/theme-provider";
import { QueryProvider } from "@/components/provider/query-provider";

const inter = Inter({
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "CodeReview",
    description: "An AI Powered Code Review Platform",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.className} antialiased`}>
                <QueryProvider>
                    <ClerkProvider>
                        <ThemeProvider
                            attribute="class"
                            defaultTheme="system"
                            disableTransitionOnChange
                        >
                            {children}
                        </ThemeProvider>
                    </ClerkProvider>
                </QueryProvider>
            </body>
        </html>
    );
}

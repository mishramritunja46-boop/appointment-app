import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "./ConvexClientProvider";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Admin — ${process.env.NEXT_PUBLIC_DOCTOR_NAME} Dermatology",
  description: "Admin panel for managing appointments and patients.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.variable} antialiased`}>
          <ConvexClientProvider>
            <div className="flex min-h-screen">
              <AdminSidebar />
              <div className="flex-1 ml-[260px] flex flex-col min-h-screen max-lg:ml-0">
                <AdminHeader />
                <div className="flex-1 p-10 max-w-[1400px] mx-auto w-full max-lg:py-6 max-lg:px-5">{children}</div>
              </div>
            </div>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}


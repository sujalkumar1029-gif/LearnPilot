import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext";
import { AuthProvider } from "../context/AuthContext";

export const metadata: Metadata = {
  title: "LearnPilot — Student Cockpit & AI Learning GPS",
  description: "Personalized, adaptive GPS for career learning powered by Bayesian Knowledge Tracing and NetworkX skill graphs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-background text-textPrimary min-h-screen transition-colors duration-250">
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import "./globals.css";
import { AuthProvider } from "../lib/AuthContext";

export const metadata = {
  title: "HR ML",
  description: "Next.js + FastAPI authentication",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
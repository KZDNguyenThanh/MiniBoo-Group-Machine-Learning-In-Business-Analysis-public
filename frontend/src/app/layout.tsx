import Link from "next/link";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        {/* Navigation bar */}
        <nav className="bg-white shadow px-6 py-4 flex gap-6">
          <Link href="/" className="hover:text-blue-600 font-medium">Home</Link>
          <Link href="/stats" className="hover:text-blue-600 font-medium">Statistics</Link>
          <Link href="/ml" className="hover:text-blue-600 font-medium">Machine Learning</Link>
          <Link href="/login" className="hover:text-blue-600 font-medium">Login</Link>
        </nav>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}
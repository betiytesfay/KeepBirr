import "./globals.css";
import Providers from "./providers.jsx";

export const metadata = {
  title: "Birres - Personal Finance & Expense Tracker",
  description: "Track daily expenses in ETB, set monthly budgets, and manage money lent and owed with Birres.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-gray-900">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

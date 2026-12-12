import "./globals.css";

export const metadata = {
  title: "AI Intuitive Quest",
  description: "How Claude works, first-hand, and how to build the same way.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

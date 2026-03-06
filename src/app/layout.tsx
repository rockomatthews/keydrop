import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KeyDrop",
  description: "Securely pass secrets to your bot without pasting into chat.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "ui-sans-serif, system-ui" }}>{children}</body>
    </html>
  );
}

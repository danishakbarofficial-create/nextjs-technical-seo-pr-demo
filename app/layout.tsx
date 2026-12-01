import type { ReactNode } from "react";

export const metadata = {
  title: "Next.js Technical SEO PR Demo",
  description: "Problem -> Data -> Solution -> Pull Request reference implementation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: "2rem", color: "#0f172a" }}>
        {children}
      </body>
    </html>
  );
}

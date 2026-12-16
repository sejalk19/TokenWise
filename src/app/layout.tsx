import type { Metadata } from "next";
import "./globals.css";
import "./polish.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_BASE_URL ?? "https://tokenwise.example"),
  title: { default: "TokenWise — Make your LLM bill make more sense", template: "%s | TokenWise" },
  description: "Map your LLM workload, compare published model pricing, and see practical monthly savings estimates.",
  openGraph: { title: "TokenWise — LLM Cost Optimizer", description: "Clear math for your LLM spend.", type: "website" },
  twitter: { card: "summary_large_image", title: "TokenWise — LLM Cost Optimizer", description: "Clear math for your LLM spend." },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}

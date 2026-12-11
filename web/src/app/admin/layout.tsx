import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | TucTour",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="mx-auto w-full max-w-5xl px-4 py-6">{children}</div>;
}

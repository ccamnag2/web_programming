import type { Metadata } from "next";
import { CartProvider } from "@/components/CartProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "배달 3사 가격 비교",
  description: "배달의민족, 쿠팡이츠, 요기요의 혜택을 합쳐 비교합니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <div className="mx-auto min-h-screen w-full max-w-md bg-white px-4 py-5 shadow-[0_0_24px_rgba(0,0,0,0.05)]">
          <CartProvider>{children}</CartProvider>
        </div>
      </body>
    </html>
  );
}

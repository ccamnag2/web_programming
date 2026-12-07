"use client";

import { useRouter } from "next/navigation";

type BackButtonProps = {
  // 이 사이트 안에서 돌아갈 화면이 없을 때(주소를 직접 열었을 때) 갈 곳. 기본은 메인.
  fallbackHref?: string;
};

type NavigationLike = { canGoBack: boolean };

// 이 탭에서 이 사이트 안의 이전 화면으로 돌아갈 수 있는지 본다.
// Navigation API가 있으면 그 값을 쓰고, 없으면 브라우저 기록 개수로 대신 판단한다.
function canGoBackInSite(): boolean {
  const navigation = (window as unknown as { navigation?: NavigationLike })
    .navigation;
  if (navigation && typeof navigation.canGoBack === "boolean") {
    return navigation.canGoBack;
  }
  return window.history.length > 1;
}

// 직전에 보던 화면으로 돌아간다.
// 돌아갈 화면이 없으면 fallbackHref로 "바꿔치기"한다. push로 새 기록을 쌓으면
// 거기서 다시 이전 화면으로 갔을 때 방금 떠난 화면으로 되돌아오는 고리가 생긴다.
export function goBack(
  router: { back: () => void; replace: (href: string) => void },
  fallbackHref: string,
) {
  if (canGoBackInSite()) {
    router.back();
  } else {
    router.replace(fallbackHref);
  }
}

export default function BackButton({ fallbackHref = "/" }: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    goBack(router, fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="cursor-pointer text-sm text-gray-500"
    >
      ← 이전 화면으로
    </button>
  );
}

// 한국 시간 기준 날짜. 예: 2026. 11. 30.
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }

  return `${(meters / 1000).toFixed(1)}km`;
}

// 금액. 예: 18,000원
export function formatPrice(won: number): string {
  return `${won.toLocaleString("ko-KR")}원`;
}

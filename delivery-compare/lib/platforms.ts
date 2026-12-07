export type PlatformId = "baemin" | "coupangeats" | "yogiyo";

export type Platform = {
  id: PlatformId;
  name: string;
};

export const platforms: Platform[] = [
  { id: "baemin", name: "배달의민족" },
  { id: "coupangeats", name: "쿠팡이츠" },
  { id: "yogiyo", name: "요기요" },
];

// 화면에서 배달사를 구분하는 색. 배민 민트, 쿠팡이츠 빨강, 요기요 분홍.
export const platformTone: Record<
  PlatformId,
  { solid: string; text: string; soft: string; bar: string }
> = {
  baemin: {
    solid: "bg-[#00b3a4]",
    text: "text-[#00988c]",
    soft: "bg-[#f2fbfa]",
    bar: "border-l-[#00b3a4]",
  },
  coupangeats: {
    solid: "bg-[#e52528]",
    text: "text-[#e52528]",
    soft: "bg-[#fff5f5]",
    bar: "border-l-[#e52528]",
  },
  yogiyo: {
    solid: "bg-[#fa0050]",
    text: "text-[#fa0050]",
    soft: "bg-[#fff3f7]",
    bar: "border-l-[#fa0050]",
  },
};

export function getPlatformName(id: PlatformId): string {
  return platforms.find((platform) => platform.id === id)?.name ?? id;
}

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

export function getPlatformName(id: PlatformId): string {
  return platforms.find((platform) => platform.id === id)?.name ?? id;
}

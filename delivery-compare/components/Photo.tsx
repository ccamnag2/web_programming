type PhotoProps = {
  url: string | null;
  alt: string;
};

// 부모 칸을 가득 채운다. 크기는 쓰는 쪽에서 정한다. 사진 주소가 없으면 "사진 없음" 칸을 보여 준다.
// 가게 사진과 메뉴 사진이 함께 쓴다.
export default function Photo({ url, alt }: PhotoProps) {
  if (!url) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#f3f3f3] text-sm text-gray-400">
        사진 없음
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={alt} className="h-full w-full object-cover" />
  );
}

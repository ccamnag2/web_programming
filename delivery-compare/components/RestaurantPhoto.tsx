import Photo from "@/components/Photo";
import type { Restaurant } from "@/lib/restaurants";

type RestaurantPhotoProps = {
  restaurant: Restaurant;
};

// 부모 칸을 가득 채운다. 크기는 쓰는 쪽에서 정한다.
// 검색 결과 카드와 가게정보 탭이 같은 사진을 보여 주도록 함께 쓴다.
export default function RestaurantPhoto({ restaurant }: RestaurantPhotoProps) {
  return <Photo url={restaurant.photoUrl} alt={`${restaurant.name} 사진`} />;
}

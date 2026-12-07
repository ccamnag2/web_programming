import { formatDiscount, getTopCoupons } from "@/lib/coupons";
import { platforms } from "@/lib/platforms";

export default function PlatformCouponColumns() {
  return (
    <section aria-labelledby="coupons-heading" className="space-y-3">
      <h2 id="coupons-heading" className="text-lg font-bold">
        오늘의 강력 할인 쿠폰
      </h2>
      <div className="grid grid-cols-3 gap-3">
        {platforms.map((platform) => {
          const coupons = getTopCoupons(platform.id);

          return (
            <article
              key={platform.id}
              className="min-w-0 rounded-lg border border-gray-300 p-3"
            >
              <h3 className="border-b border-gray-300 pb-2 font-bold">
                {platform.name}
              </h3>
              {coupons.length === 0 ? (
                <p className="mt-3 text-gray-500">쿠폰 없음</p>
              ) : (
                <ol className="mt-3 space-y-2">
                  {coupons.map((coupon) => (
                    <li key={coupon.id}>
                      <p className="font-bold">{formatDiscount(coupon)}</p>
                      <p className="text-sm text-gray-600">{coupon.title}</p>
                    </li>
                  ))}
                </ol>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

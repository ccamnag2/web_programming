import { formatDiscount, getRankedCoupons } from "@/lib/coupons";
import { platformTone, platforms } from "@/lib/platforms";

export default function PlatformCouponColumns() {
  return (
    <section aria-labelledby="coupons-heading" className="space-y-3">
      <h2 id="coupons-heading" className="text-lg font-bold">
        오늘의 강력 할인 쿠폰
      </h2>
      <div className="grid grid-cols-3 gap-2">
        {platforms.map((platform) => {
          const coupons = getRankedCoupons(platform.id);

          const tone = platformTone[platform.id];

          return (
            <article key={platform.id} className="min-w-0">
              <h3 className={`rounded-full py-1.5 text-center text-xs font-bold text-white ${tone.solid}`}>
                {platform.name}
              </h3>
              <ol className="mt-2 space-y-2">
                {coupons.map((entry, index) => (
                  <li
                    key={entry?.coupon.id ?? `${platform.id}-empty-${index}`}
                    className={`flex min-h-24 min-w-0 flex-col items-center justify-center rounded-2xl border border-[#b5b5b5] bg-white p-2 text-center`}
                  >
                    <p className={`text-xs font-bold ${tone.text}`}>{index + 1}</p>
                    {entry ? (
                      <>
                        <p className="mt-1 text-sm font-bold">
                          {formatDiscount(entry.coupon)}
                        </p>
                        <p className="mt-1 text-xs break-keep text-gray-600">
                          {entry.restaurantName}
                        </p>
                      </>
                    ) : (
                      <p className="mt-1 text-xs text-gray-400">없음</p>
                    )}
                  </li>
                ))}
              </ol>
            </article>
          );
        })}
      </div>
    </section>
  );
}

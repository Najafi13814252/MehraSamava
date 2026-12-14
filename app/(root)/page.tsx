import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"

import { getActiveBanners } from "@/data/banner"

async function Banners() {
  await connection()

  const banners = await getActiveBanners()

  if (banners.length === 0) return null

  return (
    <section
      aria-label="بنرهای صفحه اصلی"
      className="w-full flex flex-col gay8"
    >
      {banners.map((banner, index) => {
        const content = (
          <div className="relative aspect-4/3 overflow-hidden rounded-lg">
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              unoptimized
              sizes="(max-width: 800px) 100vw, 50vw"
              priority={index === 0}
              className="object-cover"
            />
          </div>
        )

        return (
          <article key={banner.id}>
            {banner.link ? (
              <Link
                href={banner.link}
                aria-label={banner.title}
                className="block"
              >
                {content}
              </Link>
            ) : (
              content
            )}
          </article>
        )
      })}
    </section>
  )
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <Banners />
    </Suspense>
  )
}

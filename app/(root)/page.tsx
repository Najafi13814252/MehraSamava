import Image from "next/image"
import Link from "next/link"
import { prisma } from "@/lib/prisma"

export default async function Home() {
  const banners = await prisma.banner.findMany({
    where: { isActive: true },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  })

  if (banners.length === 0) return null

  return (
    <section
      aria-label="بنرهای صفحه اصلی"
      className="grid grid-cols-1 gap-5 md:grid-cols-2"
    >
      {banners.map((banner, index) => {
        const image = (
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-light">
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={index === 0}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )

        return (
          <article key={banner.id}>
            {banner.link ? (
              <Link
                href={banner.link}
                aria-label={banner.title}
                className="group block"
              >
                {image}
              </Link>
            ) : (
              image
            )}
          </article>
        )
      })}
    </section>
  )
}

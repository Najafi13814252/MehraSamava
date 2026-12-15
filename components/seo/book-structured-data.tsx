import { getBookById } from "@/data/book"
import { getFinalPrice } from "@/lib/payment/pricing"
import { serializeJsonLd, siteUrl } from "@/lib/seo"

export default async function BookStructuredData({ params }: { params: Promise<{ bookId: string }> }) {
    const { bookId } = await params
    const book = await getBookById(bookId)
    if (!book) return null

    const url = siteUrl(`/library/${book.id}`)
    const data = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Audiobook",
                "@id": `${url}#book`,
                name: book.title,
                description: book.description,
                url,
                image: siteUrl(book.imageUrl),
                inLanguage: "fa-IR",
                author: { "@type": "Person", name: book.author },
                readBy: { "@type": "Person", name: book.narrator },
                publisher: { "@type": "Organization", name: book.audioPublishing || book.publisher },
                ...(book.durationSec > 0 ? { duration: `PT${book.durationSec}S` } : {}),
                offers: {
                    "@type": "Offer",
                    url,
                    // Catalog amounts are toman; IRR in structured data is rial.
                    price: getFinalPrice(book) * 10,
                    priceCurrency: "IRR",
                    availability: "https://schema.org/InStock",
                },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "خانه", item: siteUrl() },
                    { "@type": "ListItem", position: 2, name: "کتاب‌های صوتی", item: siteUrl("/library") },
                    { "@type": "ListItem", position: 3, name: book.title, item: url },
                ],
            },
        ],
    }
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}

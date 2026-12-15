import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
    return { rules: { userAgent: "*", allow: ["/", "/api/files/images/"], disallow: ["/api/"] }, sitemap: siteUrl("/sitemap.xml") }
}

import { sitioUrl } from "@/data/sitio";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${sitioUrl}/sitemap.xml` };
}

/** Render a JSON-LD structured-data block. Pass one of the builders from
 *  lib/site/seo.ts (organizationJsonLd, websiteJsonLd, …). */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

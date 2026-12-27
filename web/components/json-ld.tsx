/**
 * Structured data for search engines (schema.org), as a JSON-LD script. `<` is written as < so
 * no text in the data can ever close the script tag early.
 */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

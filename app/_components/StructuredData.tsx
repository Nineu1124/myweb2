type StructuredDataProps = {
  data: unknown;
};

/**
 * Server-rendered JSON-LD. Escaping "<" prevents future copy containing
 * markup from being interpreted as an HTML tag inside the script element.
 */
export default function StructuredData({ data }: StructuredDataProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

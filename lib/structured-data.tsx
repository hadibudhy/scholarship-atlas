import type { ReactNode } from 'react';
import { serializeJsonLd } from '@/lib/json-ld';

export { serializeJsonLd };

export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }): ReactNode {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

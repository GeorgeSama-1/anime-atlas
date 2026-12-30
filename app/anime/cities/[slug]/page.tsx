import { permanentRedirect } from "next/navigation";
import { normalizeUrlLocale, type RawSearchParams } from "../../url-state";

export default async function CityCanonicalRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const sp = (await searchParams) ?? {};
  const lang = normalizeUrlLocale(sp.lang) ?? "en";
  permanentRedirect(`/anime/${lang}/cities/${encodeURIComponent(slug)}`);
}

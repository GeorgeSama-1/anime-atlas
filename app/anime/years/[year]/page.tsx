import { permanentRedirect } from "next/navigation";
import { normalizeUrlLocale, type RawSearchParams } from "../../url-state";

export default async function YearCanonicalRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ year: string }>;
  searchParams?: Promise<RawSearchParams>;
}) {
  const { year } = await params;
  const sp = (await searchParams) ?? {};
  const lang = normalizeUrlLocale(sp.lang) ?? "en";
  permanentRedirect(`/anime/${lang}/years/${encodeURIComponent(year)}`);
}

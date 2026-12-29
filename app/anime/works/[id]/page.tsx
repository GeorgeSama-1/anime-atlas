import { permanentRedirect } from "next/navigation";
import { normalizeUrlLocale, type RawSearchParams } from "../../url-state";

export default async function WorkCanonicalRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<RawSearchParams>;
}) {
  const { id } = await params;
  const sp = (await searchParams) ?? {};
  const lang = normalizeUrlLocale(sp.lang) ?? "en";
  permanentRedirect(`/anime/${lang}/works/${encodeURIComponent(id)}`);
}

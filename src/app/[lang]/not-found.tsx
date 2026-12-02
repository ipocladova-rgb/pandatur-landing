import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export default async function NotFound() {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">{dict.notFound.heading}</h1>
      <Link href={`/${locale}`} className="mt-6 inline-block underline">
        {dict.notFound.back}
      </Link>
    </main>
  );
}

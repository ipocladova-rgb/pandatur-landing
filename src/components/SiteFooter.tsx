import { pick } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getSiteSettings } from "@/lib/content";
import { messengerLinks } from "@/lib/messengers";
import { MessengerButtons } from "./MessengerButtons";

/** Подвал с контактами и картой офиса — общий для всех страниц (якорь #contacts). */
export async function SiteFooter() {
  const [dict, locale, settings] = await Promise.all([getDictionary(), getLocale(), getSiteSettings()]);
  const { office_lat: lat, office_lng: lng } = settings;
  const hasMap = lat !== null && lng !== null;
  const bbox = hasMap ? [lng - 0.008, lat - 0.004, lng + 0.008, lat + 0.004].join(",") : "";

  return (
    <footer id="contacts" className="mt-auto scroll-mt-20 bg-brand-dark text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">{dict.contacts.heading}</h2>
          <dl className="mt-6 space-y-4">
            <div>
              <dt className="text-sm text-white/70">{dict.contacts.address}</dt>
              <dd className="font-medium">{pick(settings.office_address, locale)}</dd>
            </div>
            <div>
              <dt className="text-sm text-white/70">{dict.contacts.hours}</dt>
              <dd className="font-medium">{pick(settings.working_hours, locale)}</dd>
            </div>
            {settings.phone && (
              <div>
                <dt className="text-sm text-white/70">{dict.contacts.phone}</dt>
                <dd>
                  <a href={`tel:${settings.phone}`} className="font-medium hover:underline" data-track="click_call">
                    {settings.phone}
                  </a>
                </dd>
              </div>
            )}
          </dl>
          <MessengerButtons links={messengerLinks(settings)} dict={dict} className="mt-6" />
        </div>
        {hasMap && (
          <div className="overflow-hidden rounded-2xl bg-white/10">
            <iframe
              title={dict.contacts.mapTitle}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
              loading="lazy"
              className="h-64 w-full border-0 md:h-full md:min-h-72"
            />
            <a
              href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-4 py-3 text-sm font-semibold hover:underline"
            >
              {dict.contacts.openMap} ↗
            </a>
          </div>
        )}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-white/60">
          © Pandatur · {dict.footer.demo}
        </p>
      </div>
    </footer>
  );
}

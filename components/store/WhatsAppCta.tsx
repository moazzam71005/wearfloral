import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppCta() {
  return (
    <section className="bg-stone-900 py-16 sm:py-20">
      <div className="mx-auto max-w-xl px-4 text-center">
        <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
          Looking for a certain brand or print?
        </h2>
        <p className="mt-3 text-stone-300">
          Tell us what you have in mind and we&apos;ll check what is in stock.
        </p>
        <a
          href={buildWhatsAppUrl("Hi! I'm looking for ")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex h-12 items-center rounded-xl bg-rose-500 px-7 text-sm font-semibold text-white transition hover:bg-rose-600"
        >
          Message us on WhatsApp
        </a>
      </div>
    </section>
  );
}

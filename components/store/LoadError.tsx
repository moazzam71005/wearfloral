"use client";

import { useData } from "@/context/DataContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";

/** Shown when products fail to load, so a connection problem does not look like an empty shop. */
export function LoadError() {
  const { reload } = useData();

  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
      <h2 className="font-heading text-2xl font-bold text-stone-900">
        We couldn&apos;t load our pieces
      </h2>
      <p className="mt-2 text-stone-600">
        Check your connection and try again. You can also ask us what is in stock on WhatsApp.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          className="h-11 bg-rose-500 px-5 text-white hover:bg-rose-600"
          onClick={() => void reload()}
        >
          Try again
        </Button>
        <Button variant="outline" className="h-11 px-5" asChild>
          <a
            href={buildWhatsAppUrl("Hi! Which pieces do you have in stock?")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}

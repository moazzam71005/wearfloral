import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { STORE_EMAIL, STORE_LOCATION, STORE_PHONE, BRANDS } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  return (
    <footer className="border-t border-stone-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image src="/logo.png" alt="Wear Floral" width={280} height={112} className="h-20 w-auto object-contain" />
            <p className="mt-4 text-sm leading-relaxed text-stone-500">
              Premium unstitched fabrics and King size bedsheets from renowned Pakistani brands.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-900">Brands</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-stone-500">
              {BRANDS.map((brand) => (
                <li key={brand}>
                  <Link href={`/shop?brand=${encodeURIComponent(brand)}`} className="hover:text-rose-600">
                    {brand}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-900">Help</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-500">
              <li><Link href="/shop" className="hover:text-rose-600">Shop fabrics</Link></li>
              <li><Link href="/shop?category=bedsheet" className="hover:text-rose-600">Bedsheets</Link></li>
              <li><Link href="/account" className="hover:text-rose-600">My Orders</Link></li>
              <li><Link href="/login" className="hover:text-rose-600">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-900">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-stone-500">
              <li>
                <a href={`mailto:${STORE_EMAIL}`} className="flex items-center gap-2 hover:text-rose-600">
                  <Mail className="h-4 w-4 shrink-0" />{STORE_EMAIL}
                </a>
              </li>
              <li>
                <a href={`tel:${STORE_PHONE.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-rose-600">
                  <Phone className="h-4 w-4 shrink-0" />{STORE_PHONE}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl("Hi! I have a question.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-rose-600"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />Chat on WhatsApp
                </a>
              </li>
              <li className="flex items-start gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5" />{STORE_LOCATION}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-stone-100 pt-8 text-center text-xs text-stone-500">
          &copy; {new Date().getFullYear()} Wear Floral. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";

export function NotFoundMessage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="font-heading text-3xl font-bold text-stone-900">We can&apos;t find that page</h1>
      <p className="mt-3 text-stone-600">
        The link may be old, or the piece may have been taken off the shop.
      </p>
      <Link
        href="/shop"
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-stone-900 px-6 text-sm font-semibold text-white hover:bg-stone-700"
      >
        See all pieces
      </Link>
    </div>
  );
}

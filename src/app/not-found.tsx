import Link from "next/link";
import { TicketX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div
        aria-hidden="true"
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"
      >
        <TicketX className="h-7 w-7" />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 text-base text-slate-600">
        The event, draw, or ticket page you requested does not exist or may have moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Browse E-Ticket Catalogue
      </Link>
    </div>
  );
}

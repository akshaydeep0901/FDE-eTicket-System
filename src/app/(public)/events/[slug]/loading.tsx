import { Skeleton } from "@/components/ui/Skeleton";

export default function EventDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="mb-6 h-5 w-48" />
      <div className="grid gap-8 lg:grid-cols-12">
        <Skeleton className="h-[520px] lg:col-span-5" />
        <Skeleton className="h-[520px] lg:col-span-7" />
      </div>
    </div>
  );
}

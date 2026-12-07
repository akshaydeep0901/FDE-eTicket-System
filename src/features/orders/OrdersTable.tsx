"use client";

import {
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye, Search, Ticket } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { OrderDto, OrderStatus } from "@/contracts";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency, formatShortDate, formatTicketNumber } from "@/lib/format";
import { TicketPassModal } from "./TicketPassModal";
import { useOrdersQuery } from "./useOrdersQuery";

const ordersTableFeatures = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
});

const columnHelper = createColumnHelper<typeof ordersTableFeatures, OrderDto>();

const ORDER_STATUSES: Array<OrderStatus | "all"> = ["all", "confirmed", "pending", "cancelled"];

export function OrdersTable() {
  const searchParams = useSearchParams();
  const highlightOrderId = searchParams.get("highlight");

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);
  const [sortAnnouncement, setSortAnnouncement] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const activeSort = sorting[0];
  const sortBy = (
    activeSort?.id === "totalAmountCents" || activeSort?.id === "status"
      ? activeSort.id
      : "createdAt"
  ) as "createdAt" | "totalAmountCents" | "status";
  const sortDir = activeSort?.desc ? "desc" : "asc";

  const { data, isLoading, isFetching, isError, error, refetch } = useOrdersQuery({
    search: debouncedSearch || undefined,
    status: statusFilter,
    sortBy,
    sortDir,
    page,
    limit: 8,
  });

  const orders = useMemo(() => data?.items ?? [], [data?.items]);
  const meta = data?.meta ?? { page: 1, limit: 8, total: 0, totalPages: 1 };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("orderCode", {
          header: "Order Code",
          enableSorting: false,
          cell: (info) => (
            <span className="font-mono text-xs font-bold text-slate-900">{info.getValue()}</span>
          ),
        }),
        columnHelper.display({
          id: "events",
          header: "Event / Draw & Numbers",
          cell: ({ row }) => {
            const firstItem = row.original.items[0];
            const allNumbers = row.original.items.flatMap((it) => it.numbers);
            return (
              <div className="min-w-48">
                <p className="font-semibold text-slate-900">
                  {firstItem?.eventTitle ?? "Ticket Order"}
                  {row.original.items.length > 1 ? ` (+${row.original.items.length - 1} more)` : ""}
                </p>
                <p className="mt-0.5 font-mono text-xs text-indigo-700">
                  {allNumbers
                    .slice(0, 5)
                    .map((n) => formatTicketNumber(n))
                    .join(", ")}
                  {allNumbers.length > 5 ? ` +${allNumbers.length - 5} more` : ""}
                </p>
              </div>
            );
          },
        }),
        columnHelper.accessor("createdAt", {
          header: "Purchased",
          enableSorting: true,
          cell: (info) => (
            <span className="text-slate-600">{formatShortDate(info.getValue())}</span>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Status",
          enableSorting: true,
          cell: (info) => {
            const status = info.getValue();
            const tone =
              status === "confirmed" ? "success" : status === "pending" ? "warning" : "danger";
            return <Badge tone={tone}>{ORDER_STATUS_LABELS[status] ?? status}</Badge>;
          },
        }),
        columnHelper.accessor("totalAmountCents", {
          header: "Total",
          enableSorting: true,
          cell: (info) => (
            <span className="font-bold text-slate-900">
              {formatCurrency(info.getValue(), info.row.original.currency)}
            </span>
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: "Order",
          cell: ({ row }) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedOrder(row.original)}
              leftIcon={<Eye className="h-3.5 w-3.5" />}
            >
              View Order
            </Button>
          ),
        }),
      ]),
    []
  );

  const table = useTable<typeof ordersTableFeatures, OrderDto, { sorting: SortingState }>(
    {
      features: ordersTableFeatures,
      data: orders,
      columns,
      manualSorting: true,
      manualPagination: true,
      pageCount: meta.totalPages,
      state: {
        sorting,
      },
      onSortingChange: (updater) => {
        const next = typeof updater === "function" ? updater(sorting) : updater;
        setSorting(next);
        const col = next[0];
        if (col) {
          setSortAnnouncement(`Sorted by ${col.id}, ${col.desc ? "descending" : "ascending"}`);
        }
      },
    },
    (state) => ({ sorting: state.sorting })
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="visually-hidden" role="status" aria-live="polite">
        {sortAnnouncement}
      </div>

      <search aria-label="Filter order history">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="orders-search" className="visually-hidden">
              Search by order code or event title
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="orders-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search order code (TM-2026-...) or event..."
              spellCheck={false}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="order-status-filter" className="text-xs font-semibold text-slate-600">
              Status
            </label>
            <select
              id="order-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as OrderStatus | "all");
                setPage(1);
              }}
              className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === "all" ? "All Statuses" : (ORDER_STATUS_LABELS[st] ?? st)}
                </option>
              ))}
            </select>
            {isFetching && <span className="text-xs text-indigo-700">Syncing...</span>}
          </div>
        </div>
      </search>

      {isError ? (
        <ErrorAlert
          title="Could not load your orders"
          message={error instanceof Error ? error.message : "Failed to load orders."}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" />}
          title="No orders found"
          description={
            debouncedSearch || statusFilter !== "all"
              ? "No orders match your current search or status filter."
              : "You haven't purchased any event passes or draw tickets yet."
          }
          action={
            debouncedSearch || statusFilter !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setStatusFilter("all");
                }}
              >
                Reset filters
              </Button>
            ) : (
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Browse E-Ticket Catalogue
              </Link>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="orders-table-caption"
            className="orders-table-region focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <caption id="orders-table-caption" className="visually-hidden">
                Purchased e-ticket orders and assigned numbers
              </caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wide text-slate-600 uppercase">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const canSort = header.column.getCanSort();
                      const sorted = header.column.getIsSorted();
                      const ariaSort =
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : undefined;

                      return (
                        <th
                          key={header.id}
                          scope="col"
                          aria-sort={ariaSort}
                          className={canSort ? "p-0" : "px-5 py-3.5"}
                        >
                          {canSort ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="flex min-h-11 w-full items-center gap-1.5 px-5 py-3.5 text-left font-bold uppercase hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 cursor-pointer"
                            >
                              <table.FlexRender header={header} />
                              <span className="visually-hidden"> (sortable)</span>
                              <ArrowUpDown
                                className="h-3.5 w-3.5 text-slate-400"
                                aria-hidden="true"
                              />
                            </button>
                          ) : (
                            <table.FlexRender header={header} />
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-200">
                {table.getRowModel().rows.map((row) => {
                  const isHighlighted = highlightOrderId === row.original.id;
                  return (
                    <tr
                      key={row.id}
                      className={
                        isHighlighted
                          ? "bg-indigo-50/70 transition-colors"
                          : "hover:bg-slate-50/80 transition-colors"
                      }
                    >
                      {row.getAllCells().map((cell) => (
                        <td key={cell.id} className="px-5 py-4 align-middle">
                          <table.FlexRender cell={cell} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {meta.totalPages > 1 && (
            <nav
              aria-label="Orders pagination"
              className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-5 py-3"
            >
              <p className="text-xs font-medium text-slate-600">
                Page {meta.page} of {meta.totalPages} ({meta.total} orders)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                >
                  Next
                </Button>
              </div>
            </nav>
          )}
        </div>
      )}

      <TicketPassModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}

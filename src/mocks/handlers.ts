import { http, HttpResponse, delay } from "msw";
import {
  CreateOrderRequestSchema,
  LoginRequestSchema,
  RegisterRequestSchema,
  type OrderDto,
} from "@/contracts";
import { env } from "@/lib/env";
import { getMockDb, persistMockDb } from "./mock-db";

const API_BASE = env.apiBaseUrl.replace(/\/$/, "");

function parseTokenUserId(authHeader: string | null): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token.startsWith("mock_jwt_")) return null;
  return token.slice("mock_jwt_".length) || null;
}

function makeToken(userId: string): string {
  return `mock_jwt_${userId}`;
}

async function networkDelay(): Promise<void> {
  if (process.env.NODE_ENV === "test") return;
  await delay(180);
}

export const handlers = [
  // CORS preflight handler for cross-origin test environments (jsdom)
  http.options(`${API_BASE}/*`, ({ request }) => {
    const origin = request.headers.get("Origin") ?? "*";
    return new HttpResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Allow-Credentials": "true",
      },
    });
  }),

  // Auth: Login
  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    await networkDelay();
    const body = await request.json();
    const parsed = LoginRequestSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: "VALIDATION_ERROR", message: "Invalid login credentials format." },
        { status: 400 }
      );
    }

    const db = getMockDb();
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === parsed.data.email.toLowerCase() &&
        u.password === parsed.data.password
    );

    if (!user) {
      return HttpResponse.json(
        { code: "INVALID_CREDENTIALS", message: "Incorrect email or password." },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      accessToken: makeToken(user.id),
      expiresIn: 900,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  }),

  // Auth: Register
  http.post(`${API_BASE}/auth/register`, async ({ request }) => {
    await networkDelay();
    const body = await request.json();
    const parsed = RegisterRequestSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: "VALIDATION_ERROR", message: "Please check your registration details." },
        { status: 400 }
      );
    }

    const db = getMockDb();
    const exists = db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
    if (exists) {
      return HttpResponse.json(
        { code: "EMAIL_EXISTS", message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      role: "customer" as const,
    };
    db.users.push(newUser);
    persistMockDb();

    return HttpResponse.json(
      {
        accessToken: makeToken(newUser.id),
        expiresIn: 900,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  }),

  // Auth: Refresh
  http.post(`${API_BASE}/auth/refresh`, async () => {
    await networkDelay();
    const db = getMockDb();
    const storedUserId =
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("ticketmint_mock_refresh_user")
        : null;

    if (!storedUserId) {
      return HttpResponse.json(
        { code: "REFRESH_EXPIRED", message: "Session expired. Please sign in again." },
        { status: 401 }
      );
    }

    const user = db.users.find((u) => u.id === storedUserId);
    if (!user) {
      return HttpResponse.json(
        { code: "REFRESH_INVALID", message: "User session not found." },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      accessToken: makeToken(user.id),
      expiresIn: 900,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  }),

  // Auth: Me
  http.get(`${API_BASE}/auth/me`, async ({ request }) => {
    await networkDelay();
    const userId = parseTokenUserId(request.headers.get("Authorization"));
    if (!userId) {
      return HttpResponse.json(
        { code: "UNAUTHORIZED", message: "Authentication required." },
        { status: 401 }
      );
    }
    const db = getMockDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      return HttpResponse.json({ code: "NOT_FOUND", message: "User not found." }, { status: 404 });
    }
    return HttpResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }),

  // Auth: Logout
  http.post(`${API_BASE}/auth/logout`, async () => {
    await networkDelay();
    return HttpResponse.json({ ok: true });
  }),

  // Events: List with search, category, sort, pagination
  http.get(`${API_BASE}/events`, async ({ request }) => {
    await networkDelay();
    const url = new URL(request.url);
    const search = (url.searchParams.get("search") ?? "").trim().toLowerCase();
    const category = url.searchParams.get("category") ?? "all";
    const sort = url.searchParams.get("sort") ?? "featured";
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 6)));

    const db = getMockDb();
    let filtered = [...db.events];

    if (category && category !== "all") {
      filtered = filtered.filter((e) => e.category === category);
    }

    if (search) {
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(search) ||
          e.subtitle.toLowerCase().includes(search) ||
          e.city.toLowerCase().includes(search) ||
          e.venue.toLowerCase().includes(search)
      );
    }

    filtered.sort((a, b) => {
      if (sort === "price-asc") return a.priceCents - b.priceCents;
      if (sort === "price-desc") return b.priceCents - a.priceCents;
      if (sort === "date-asc") return a.startsAt.localeCompare(b.startsAt);
      // default featured first
      return Number(b.featured) - Number(a.featured) || a.startsAt.localeCompare(b.startsAt);
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return HttpResponse.json({
      items,
      meta: { page, limit, total, totalPages },
    });
  }),

  // Events: Detail by slug
  http.get(`${API_BASE}/events/:slug`, async ({ params }) => {
    await networkDelay();
    const db = getMockDb();
    const event = db.events.find((e) => e.slug === params.slug || e.id === params.slug);
    if (!event) {
      return HttpResponse.json(
        { code: "EVENT_NOT_FOUND", message: "Event not found." },
        { status: 404 }
      );
    }
    return HttpResponse.json(event);
  }),

  // Events: Available numbers pool
  http.get(`${API_BASE}/events/:id/numbers`, async ({ params }) => {
    await networkDelay();
    const db = getMockDb();
    const event = db.events.find((e) => e.id === params.id || e.slug === params.id);
    if (!event) {
      return HttpResponse.json(
        { code: "EVENT_NOT_FOUND", message: "Event not found." },
        { status: 404 }
      );
    }
    const slots = db.slotsByEventId[event.id] ?? [];
    const availableCount = slots.filter((s) => s.status === "available").length;

    return HttpResponse.json({
      eventId: event.id,
      total: slots.length,
      availableCount,
      slots,
    });
  }),

  // Orders: Create order (atomic number check with 409 Conflict)
  http.post(`${API_BASE}/orders`, async ({ request }) => {
    await networkDelay();
    const userId = parseTokenUserId(request.headers.get("Authorization"));
    if (!userId) {
      return HttpResponse.json(
        { code: "UNAUTHORIZED", message: "Please sign in to complete your order." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = CreateOrderRequestSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: "VALIDATION_ERROR", message: "Order payload is invalid." },
        { status: 400 }
      );
    }

    const db = getMockDb();
    const orderItems: OrderDto["items"] = [];
    let totalAmountCents = 0;

    // First pass: validate all events and number availability before mutating
    for (const item of parsed.data.items) {
      const event = db.events.find((e) => e.id === item.eventId);
      if (!event) {
        return HttpResponse.json(
          { code: "EVENT_NOT_FOUND", message: `Event ${item.eventId} no longer exists.` },
          { status: 404 }
        );
      }

      const slots = db.slotsByEventId[event.id] ?? [];
      const takenConflicts: number[] = [];

      for (const num of item.selectedNumbers) {
        const slot = slots.find((s) => s.number === num);
        if (!slot || slot.status !== "available") {
          takenConflicts.push(num);
        }
      }

      if (takenConflicts.length > 0) {
        return HttpResponse.json(
          {
            code: "NUMBERS_ALREADY_TAKEN",
            message: `Ticket number(s) ${takenConflicts.join(", ")} for "${event.title}" were just claimed. Please pick different numbers.`,
          },
          { status: 409 }
        );
      }

      totalAmountCents += event.priceCents * item.selectedNumbers.length;
      orderItems.push({
        eventId: event.id,
        eventSlug: event.slug,
        eventTitle: event.title,
        category: event.category,
        mode: event.mode,
        venue: event.venue,
        startsAt: event.startsAt,
        unitPriceCents: event.priceCents,
        numbers: [...item.selectedNumbers].sort((a, b) => a - b),
        holders: item.holders,
      });
    }

    // Second pass: mark slots taken and decrement availableTickets
    for (const item of orderItems) {
      const event = db.events.find((e) => e.id === item.eventId);
      const slots = db.slotsByEventId[item.eventId] ?? [];
      const numberSet = new Set(item.numbers);
      for (const slot of slots) {
        if (numberSet.has(slot.number)) {
          slot.status = "taken";
        }
      }
      if (event) {
        event.availableTickets = slots.filter((s) => s.status === "available").length;
      }
    }

    const newOrder: OrderDto = {
      id: `ord_${Date.now()}`,
      orderCode: `TM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      userId,
      buyerName: parsed.data.buyerName,
      buyerEmail: parsed.data.buyerEmail,
      status: "confirmed",
      totalAmountCents,
      currency: "USD",
      createdAt: new Date().toISOString(),
      items: orderItems,
    };

    db.orders.unshift(newOrder);
    persistMockDb();

    return HttpResponse.json(newOrder, { status: 201 });
  }),

  // Orders: List authenticated user's orders
  http.get(`${API_BASE}/orders`, async ({ request }) => {
    await networkDelay();
    const userId = parseTokenUserId(request.headers.get("Authorization"));
    if (!userId) {
      return HttpResponse.json(
        { code: "UNAUTHORIZED", message: "Sign in to view your orders." },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const search = (url.searchParams.get("search") ?? "").trim().toLowerCase();
    const status = url.searchParams.get("status") ?? "all";
    const sortBy = url.searchParams.get("sortBy") ?? "createdAt";
    const sortDir = url.searchParams.get("sortDir") ?? "desc";
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 10)));

    const db = getMockDb();
    let userOrders = db.orders.filter((o) => o.userId === userId);

    if (status && status !== "all") {
      userOrders = userOrders.filter((o) => o.status === status);
    }

    if (search) {
      userOrders = userOrders.filter(
        (o) =>
          o.orderCode.toLowerCase().includes(search) ||
          o.items.some((it) => it.eventTitle.toLowerCase().includes(search))
      );
    }

    userOrders.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "totalAmountCents") {
        return dir * (a.totalAmountCents - b.totalAmountCents);
      }
      if (sortBy === "status") {
        return dir * a.status.localeCompare(b.status);
      }
      return dir * a.createdAt.localeCompare(b.createdAt);
    });

    const total = userOrders.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = userOrders.slice(start, start + limit);

    return HttpResponse.json({
      items,
      meta: { page, limit, total, totalPages },
    });
  }),

  // Orders: Single order detail
  http.get(`${API_BASE}/orders/:id`, async ({ request, params }) => {
    await networkDelay();
    const userId = parseTokenUserId(request.headers.get("Authorization"));
    if (!userId) {
      return HttpResponse.json(
        { code: "UNAUTHORIZED", message: "Sign in required." },
        { status: 401 }
      );
    }
    const db = getMockDb();
    const order = db.orders.find((o) => o.id === params.id && o.userId === userId);
    if (!order) {
      return HttpResponse.json(
        { code: "ORDER_NOT_FOUND", message: "Order not found." },
        { status: 404 }
      );
    }
    return HttpResponse.json(order);
  }),
];

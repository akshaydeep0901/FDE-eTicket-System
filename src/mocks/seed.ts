import type { EventDto, OrderDto, TicketNumberSlotDto, UserDto } from "@/contracts";
import { DEMO_USER_CREDENTIALS } from "@/lib/constants";

export interface MockUserRecord extends UserDto {
  password: string;
}

export const SEED_USERS: MockUserRecord[] = [
  {
    id: "usr_demo_01",
    name: "Alex Mercer",
    email: DEMO_USER_CREDENTIALS.email,
    password: DEMO_USER_CREDENTIALS.password,
    role: "customer",
  },
];

export const SEED_EVENTS: EventDto[] = [
  {
    id: "evt_monsoon_402",
    slug: "mega-monsoon-lucky-draw-402",
    title: "Mega Monsoon Lucky Draw #402",
    subtitle: "Pick your lucky numbers from 600 verified draw entries",
    description:
      "Flagship numbered draw with transparent serial tracking, instant e-ticket issuance, and live draw verification. Select up to 10 individual numbers from the pool or use Quick Pick.",
    category: "lucky-draw",
    mode: "numbered-draw",
    venue: "Central Civic Auditorium (Live Streamed)",
    city: "Austin, TX",
    startsAt: "2027-02-18T19:00:00.000Z",
    drawClosesAt: "2027-02-18T18:30:00.000Z",
    priceCents: 1500,
    currency: "USD",
    imageUrl: "/images/events/mega-monsoon.svg",
    totalTickets: 600,
    availableTickets: 510,
    maxPerOrder: 10,
    featured: true,
    prizePool: "$50,000 Jackpot Pool",
  },
  {
    id: "evt_midnight_gold",
    slug: "midnight-gold-charity-raffle",
    title: "Midnight Gold Charity Raffle",
    subtitle: "Limited 120-ticket numbered charity draw with VIP perks",
    description:
      "Every numbered pass supports community STEM scholarships. Includes instant digital ticket stub and automatic entry into the $15,000 grand prize drawing plus 5 VIP concert passes.",
    category: "lucky-draw",
    mode: "numbered-draw",
    venue: "Harbor Pavilion Hall",
    city: "Seattle, WA",
    startsAt: "2027-01-29T20:00:00.000Z",
    drawClosesAt: "2027-01-29T19:30:00.000Z",
    priceCents: 2500,
    currency: "USD",
    imageUrl: "/images/events/midnight-gold.svg",
    totalTickets: 120,
    availableTickets: 92,
    maxPerOrder: 6,
    featured: true,
    prizePool: "$15,000 + 5 VIP Passes",
  },
  {
    id: "evt_neon_pulse",
    slug: "neon-pulse-electronic-festival",
    title: "Neon Pulse Electronic Festival",
    subtitle: "Numbered floor & mezzanine passes for the arena tour",
    description:
      "Full audiovisual arena experience featuring 6 international electronic acts. Choose exact numbered pass slots from Floor A or Mezzanine tiers for fast QR gate check-in.",
    category: "concert",
    mode: "seated-event",
    venue: "Skyline Dome Arena",
    city: "Chicago, IL",
    startsAt: "2027-03-14T21:00:00.000Z",
    priceCents: 8900,
    currency: "USD",
    imageUrl: "/images/events/neon-pulse.svg",
    totalTickets: 100,
    availableTickets: 78,
    maxPerOrder: 6,
    featured: true,
  },
  {
    id: "evt_premier_cup",
    slug: "premier-cup-championship-final",
    title: "Premier Cup Championship Final",
    subtitle: "Reserved numbered stadium passes for the title match",
    description:
      "Watch the season finale live from reserved numbered stadium blocks. Digital e-tickets include gate entry barcode and seat number assignment.",
    category: "sports",
    mode: "seated-event",
    venue: "Emerald National Stadium",
    city: "Boston, MA",
    startsAt: "2027-04-04T17:30:00.000Z",
    priceCents: 12000,
    currency: "USD",
    imageUrl: "/images/events/premier-cup.svg",
    totalTickets: 160,
    availableTickets: 128,
    maxPerOrder: 8,
    featured: false,
  },
  {
    id: "evt_ai_summit",
    slug: "ai-builders-summit-2027",
    title: "AI & Systems Builders Summit",
    subtitle: "Numbered workshop & keynote seating badges",
    description:
      "Two-day engineering conference covering distributed backends, modern web architectures, and production AI systems. Pick your numbered badge slot for reserved workshop seating.",
    category: "conference",
    mode: "seated-event",
    venue: "Moscone West Center",
    city: "San Francisco, CA",
    startsAt: "2027-05-12T09:00:00.000Z",
    priceCents: 19900,
    currency: "USD",
    imageUrl: "/images/events/ai-summit.svg",
    totalTickets: 80,
    availableTickets: 64,
    maxPerOrder: 5,
    featured: false,
  },
  {
    id: "evt_silver_draw",
    slug: "weekend-classic-silver-draw-88",
    title: "Weekend Classic Silver Draw #88",
    subtitle: "High-odds 90-number weekend cash prize pool",
    description:
      "Compact 90-number pool built for quick weekend draws. Select your favorite lucky digits and receive an immutable order confirmation in your account.",
    category: "lucky-draw",
    mode: "numbered-draw",
    venue: "TicketMint Verified Draw Studio",
    city: "Denver, CO",
    startsAt: "2027-01-17T18:00:00.000Z",
    drawClosesAt: "2027-01-17T17:45:00.000Z",
    priceCents: 1000,
    currency: "USD",
    imageUrl: "/images/events/silver-draw.svg",
    totalTickets: 90,
    availableTickets: 72,
    maxPerOrder: 8,
    featured: false,
    prizePool: "$5,000 Guaranteed Cash",
  },
  {
    id: "evt_rooftop_sessions",
    slug: "acoustic-rooftop-sessions",
    title: "Acoustic Rooftop Sessions",
    subtitle: "Intimate 60-seat numbered skyline concert",
    description:
      "Stripped-back sunset acoustic sets overlooking downtown. Only 60 numbered lounge passes available per evening.",
    category: "concert",
    mode: "seated-event",
    venue: "The Conservatory Terrace",
    city: "New York, NY",
    startsAt: "2027-04-22T19:30:00.000Z",
    priceCents: 4500,
    currency: "USD",
    imageUrl: "/images/events/rooftop-sessions.svg",
    totalTickets: 60,
    availableTickets: 48,
    maxPerOrder: 4,
    featured: false,
  },
];

export function buildSeedSlotsForEvent(event: EventDto): TicketNumberSlotDto[] {
  const padLen = event.totalTickets >= 100 ? 3 : 2;
  const slots: TicketNumberSlotDto[] = [];

  for (let num = 1; num <= event.totalTickets; num += 1) {
    // Deterministic pre-claimed numbers (~15-20% taken)
    const isPreTaken = (num * 7 + event.id.length * 3) % 11 === 0 || num === 7 || num === 14;
    const section =
      event.mode === "seated-event"
        ? num <= Math.ceil(event.totalTickets * 0.4)
          ? "Section A"
          : "Section B"
        : undefined;

    slots.push({
      number: num,
      label: String(num).padStart(padLen, "0"),
      status: isPreTaken ? "taken" : "available",
      section,
    });
  }

  return slots;
}

export const SEED_ORDERS: OrderDto[] = [
  {
    id: "ord_1001",
    orderCode: "TM-2026-8410",
    userId: "usr_demo_01",
    buyerName: "Alex Mercer",
    buyerEmail: DEMO_USER_CREDENTIALS.email,
    status: "confirmed",
    totalAmountCents: 4500,
    currency: "USD",
    createdAt: "2026-12-02T14:22:00.000Z",
    items: [
      {
        eventId: "evt_monsoon_402",
        eventSlug: "mega-monsoon-lucky-draw-402",
        eventTitle: "Mega Monsoon Lucky Draw #402",
        category: "lucky-draw",
        mode: "numbered-draw",
        venue: "Central Civic Auditorium (Live Streamed)",
        startsAt: "2027-02-18T19:00:00.000Z",
        unitPriceCents: 1500,
        numbers: [7, 14, 21],
        holders: [
          { fullName: "Alex Mercer", email: DEMO_USER_CREDENTIALS.email },
          { fullName: "Alex Mercer", email: DEMO_USER_CREDENTIALS.email },
          { fullName: "Alex Mercer", email: DEMO_USER_CREDENTIALS.email },
        ],
      },
    ],
  },
  {
    id: "ord_1002",
    orderCode: "TM-2026-8295",
    userId: "usr_demo_01",
    buyerName: "Alex Mercer",
    buyerEmail: DEMO_USER_CREDENTIALS.email,
    status: "confirmed",
    totalAmountCents: 17800,
    currency: "USD",
    createdAt: "2026-11-26T09:15:00.000Z",
    items: [
      {
        eventId: "evt_neon_pulse",
        eventSlug: "neon-pulse-electronic-festival",
        eventTitle: "Neon Pulse Electronic Festival",
        category: "concert",
        mode: "seated-event",
        venue: "Skyline Dome Arena",
        startsAt: "2027-03-14T21:00:00.000Z",
        unitPriceCents: 8900,
        numbers: [14, 28],
        holders: [
          { fullName: "Alex Mercer", email: DEMO_USER_CREDENTIALS.email },
          { fullName: "Jamie Lin", email: "jamie.lin@example.com" },
        ],
      },
    ],
  },
  {
    id: "ord_1003",
    orderCode: "TM-2026-8011",
    userId: "usr_demo_01",
    buyerName: "Alex Mercer",
    buyerEmail: DEMO_USER_CREDENTIALS.email,
    status: "pending",
    totalAmountCents: 2500,
    currency: "USD",
    createdAt: "2026-11-19T18:40:00.000Z",
    items: [
      {
        eventId: "evt_midnight_gold",
        eventSlug: "midnight-gold-charity-raffle",
        eventTitle: "Midnight Gold Charity Raffle",
        category: "lucky-draw",
        mode: "numbered-draw",
        venue: "Harbor Pavilion Hall",
        startsAt: "2027-01-29T20:00:00.000Z",
        unitPriceCents: 2500,
        numbers: [7],
        holders: [{ fullName: "Alex Mercer", email: DEMO_USER_CREDENTIALS.email }],
      },
    ],
  },
];

import type { EventDto, OrderDto, TicketNumberSlotDto } from "@/contracts";
import {
  buildSeedSlotsForEvent,
  SEED_EVENTS,
  SEED_ORDERS,
  SEED_USERS,
  type MockUserRecord,
} from "./seed";

const STORAGE_KEY = "ticketmint_mock_db_v1";

interface MockDatabaseState {
  users: MockUserRecord[];
  events: EventDto[];
  slotsByEventId: Record<string, TicketNumberSlotDto[]>;
  orders: OrderDto[];
}

function createInitialState(): MockDatabaseState {
  const events = structuredClone(SEED_EVENTS);
  const slotsByEventId: Record<string, TicketNumberSlotDto[]> = {};

  for (const event of events) {
    const slots = buildSeedSlotsForEvent(event);
    slotsByEventId[event.id] = slots;
    event.availableTickets = slots.filter((s) => s.status === "available").length;
  }

  return {
    users: structuredClone(SEED_USERS),
    events,
    slotsByEventId,
    orders: structuredClone(SEED_ORDERS),
  };
}

let memoryDb: MockDatabaseState | null = null;

function readStorage(): MockDatabaseState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MockDatabaseState;
  } catch {
    return null;
  }
}

function writeStorage(state: MockDatabaseState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export function getMockDb(): MockDatabaseState {
  if (!memoryDb) {
    memoryDb = readStorage() ?? createInitialState();
    writeStorage(memoryDb);
  }
  return memoryDb;
}

export function persistMockDb(): void {
  if (memoryDb) {
    writeStorage(memoryDb);
  }
}

export function resetMockDb(): MockDatabaseState {
  memoryDb = createInitialState();
  writeStorage(memoryDb);
  return memoryDb;
}

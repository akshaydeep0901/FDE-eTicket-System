export const DEMO_USER_CREDENTIALS = {
  email: "alex.mercer@ticketmint.dev",
  password: "DemoPass123!",
} as const;

export const SESSION_INDICATOR_COOKIE = "ticketmint_session";

export const CATEGORY_LABELS: Record<string, string> = {
  all: "All Events",
  "lucky-draw": "Lucky Draws",
  concert: "Concerts",
  sports: "Sports",
  conference: "Conferences",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  cancelled: "Cancelled",
};

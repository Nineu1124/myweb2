// A three-bit punch card. Nothing identifying, no browsing history.
export const TICKET_KEY = "nineu.tickets.v1";
export const tickets = ["pixel", "moon", "splice"] as const;
export type Ticket = (typeof tickets)[number];
export function decode(value: unknown): number {
  return typeof value === "string" && /^[0-7]$/.test(value) ? Number(value) : 0;
}
export const has = (mask: number, id: Ticket) => (mask & (1 << tickets.indexOf(id))) !== 0;
export const punch = (mask: number, id: Ticket) => mask | (1 << tickets.indexOf(id));
export const allTickets = (mask: number) => tickets.every((id) => has(mask, id));

export const initialOffsets = [2, 1, 2];
export function advance(strips: readonly number[], column: number) {
  return strips.map((offset, i) => (column === i ? (offset + 1) % 3 : offset));
}
export const aligned = (strips: readonly number[]) =>
  strips.length === 3 && strips.every((n) => n === 0);

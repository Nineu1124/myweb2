// Keep the route list available to the projector without importing prose or artwork.
export const noteSlugs = {
  universe: "delete-the-universe",
  cat: "a-cat-on-a-wire",
  bay: "one-free-slot",
  trees: "two-agents",
  cards: "1440-cards",
  pixel: "the-ninth-pixel",
} as const;

export type NoteId = keyof typeof noteSlugs;
export function noteHref(id: NoteId) {
  return `/notes/${noteSlugs[id]}/` as const;
}

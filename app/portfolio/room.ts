export const notes = [
  {
    id: "desk",
    spot: "Project",
    riddle:
      "My last step leads back to my first. Forget to break me and I’ll keep Joey’s computer dreaming forever.",
    hint: "A four-letter word for repeating code. It starts with L.",
    words: [
      "loop",
      "a loop",
      "infinite loop",
      "endless loop",
      "while loop",
      "for loop",
    ],
    title: "Dear unfinished project,",
    message:
      "I fall in love with whatever I’m building. We’ve been together for 47 open tabs and I still get butterflies when you compile.",
  },
  {
    id: "window",
    spot: "Paper",
    riddle:
      "A thousand of us can make a wish. One of us hangs above the sea in this room. My wings have creases instead of feathers.",
    hint: "A five-letter bird folded from paper. Look in the window.",
    words: [
      "crane",
      "cranes",
      "a crane",
      "paper crane",
      "origami crane",
      "paper cranes",
      "senbazuru",
    ],
    title: "Dear piece of paper,",
    message:
      "I had plans to turn you into a rose. Then a crane. Then a heart. Anyway, I’ve folded you into a legally binding invitation to my birthday party.",
  },
  {
    id: "bed",
    spot: "Cartwheel",
    riddle:
      "I keep the ocean in its bed and bring Joey back to Earth after every cartwheel. At night, the staircase outside ignores me.",
    hint: "The force that pulls you down. Seven letters, starting with G.",
    words: ["gravity", "gravitation", "force of gravity"],
    title: "Dear gravity,",
    message:
      "I did a cartwheel and the world rotated around me. I’ll take that as a win. Please send my trophy to the shelf above my bed.",
  },
] as const;
export function solves(index: number, value: string) {
  const word = value
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, "")
    .replace(/\s+/g, " ");
  return notes[index]?.words.some((w) => word === w) ?? false;
}
export type RoomPage =
  "story" | "pc" | "album" | "music" | "phone" | "fold" | "hall" | "sweater";
export const letterKey = "jil.joey.letters.v1";
export const wingKey = "jil.joey.wings.v1";
export function readLetters(value: string | null) {
  try {
    const ids: unknown = JSON.parse(value || "[]");
    if (Array.isArray(ids))
      return notes.flatMap((n, i) => (ids.includes(n.id) ? [i] : []));
  } catch {}
  return [];
}

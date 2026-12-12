export const faces = [
  { letter: "נ", name: "Nun", message: "Take a breather. The gelt stays put." },
  { letter: "ג", name: "Gimel", message: "You win the whole pot of gelt!" },
  { letter: "ה", name: "Hey", message: "Half the pot is yours. Round up!" },
  {
    letter: "ש",
    name: "Shin",
    message: "Toss one piece of gelt into the pot.",
  },
] as const;
export const spinTime = 1920;
// Index 4 is the raised shamash. Each night adds one candle to the left.
const nightAtPosition = [8, 7, 6, 5, 0, 4, 3, 2, 1];
export function isLit(position: number, night: number) {
  return nightAtPosition[position] <= night;
}
export type RooftopState = {
  count: number;
  spin: number;
  spinning: boolean;
  face: number;
};
export const initialRoof: RooftopState = {
  count: 0,
  spin: 0,
  spinning: false,
  face: 0,
};

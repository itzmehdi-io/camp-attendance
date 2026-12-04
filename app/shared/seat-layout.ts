/**
 * Physical seat positions transcribed from «شماره میزهای سالن مطالعه.xlsx».
 * Rows and columns keep the original worksheet coordinates (after removing
 * only the outer blank border). Empty rows/columns are intentional aisles or
 * desk spacing and must not be collapsed.
 */
export type HallId = "hall1" | "hall2" | "hall3" | "olympiad";

export type SeatSlot = {
  seatNo: number;
  row: number;
  col: number;
};

export type SeatHall = {
  id: HallId;
  name: string;
  rows: number;
  cols: number;
  slots: SeatSlot[];
  entrance?: { row: number; col: number; label: string };
  /** Height of the worksheet's blank rows (aisles/desk spacing). */
  rowGap?: { normal: string; compact: string };
};

export const SEAT_HALLS: SeatHall[] = [
  {
    id: "hall1",
    // Corrected from the newest «شماره میزهای سالن مطالعه.xlsx» (worksheet
    // سالن1). Worksheet rows 2–23 are kept one-for-one (internal row =
    // worksheet row - 1), including the eight blank rows (3, 6, 9, 12, 15,
    // 18, 21, 22). Those blank rows are the real desk gaps/aisles; keeping
    // them preserves the distances between seat groups — especially the
    // single-desk rows 16/17/19/20 and the two blank rows before row 23.
    // Columns B–H become cols 2–8; only the outer blank border was removed.
    name: "سالن ۱",
    rows: 22,
    cols: 8,
    rowGap: { normal: "1rem", compact: "0.75rem" },
    entrance: { row: 6, col: 2, label: "درب ورودی" },
    slots: [
      // worksheet row 2
      { seatNo: 160, row: 1, col: 2 }, { seatNo: 161, row: 1, col: 3 }, { seatNo: 162, row: 1, col: 4 },
      { seatNo: 163, row: 1, col: 6 }, { seatNo: 164, row: 1, col: 7 }, { seatNo: 165, row: 1, col: 8 },
      // worksheet rows 4 and 5
      { seatNo: 159, row: 3, col: 2 }, { seatNo: 157, row: 3, col: 3 },
      { seatNo: 155, row: 3, col: 6 }, { seatNo: 153, row: 3, col: 7 }, { seatNo: 151, row: 3, col: 8 },
      { seatNo: 158, row: 4, col: 2 }, { seatNo: 156, row: 4, col: 3 },
      { seatNo: 154, row: 4, col: 6 }, { seatNo: 152, row: 4, col: 7 }, { seatNo: 150, row: 4, col: 8 },
      // worksheet row 7 (the entrance is on the left of this row)
      { seatNo: 145, row: 6, col: 6 }, { seatNo: 147, row: 6, col: 7 }, { seatNo: 149, row: 6, col: 8 },
      // worksheet row 8
      { seatNo: 148, row: 7, col: 6 }, { seatNo: 146, row: 7, col: 7 }, { seatNo: 144, row: 7, col: 8 },
      // worksheet rows 10 and 11
      { seatNo: 143, row: 9, col: 2 }, { seatNo: 141, row: 9, col: 6 },
      { seatNo: 139, row: 9, col: 7 }, { seatNo: 137, row: 9, col: 8 },
      { seatNo: 142, row: 10, col: 2 }, { seatNo: 140, row: 10, col: 6 },
      { seatNo: 138, row: 10, col: 7 }, { seatNo: 136, row: 10, col: 8 },
      // worksheet rows 13 and 14
      { seatNo: 129, row: 12, col: 2 }, { seatNo: 131, row: 12, col: 6 },
      { seatNo: 133, row: 12, col: 7 }, { seatNo: 135, row: 12, col: 8 },
      { seatNo: 128, row: 13, col: 2 }, { seatNo: 134, row: 13, col: 6 },
      { seatNo: 132, row: 13, col: 7 }, { seatNo: 130, row: 13, col: 8 },
      // worksheet rows 16, 17, 19 and 20 — single seats in column H
      { seatNo: 124, row: 15, col: 8 },
      { seatNo: 123, row: 16, col: 8 },
      { seatNo: 122, row: 18, col: 8 },
      { seatNo: 121, row: 19, col: 8 },
      // worksheet row 23 (two blank worksheet rows sit above it)
      { seatNo: 127, row: 22, col: 4 }, { seatNo: 126, row: 22, col: 5 }, { seatNo: 125, row: 22, col: 6 },
    ],
  },
  {
    id: "hall2",
    name: "سالن ۲",
    rows: 28,
    cols: 6,
    entrance: { row: 28, col: 3, label: "درب ورودی" },
    slots: [
      { seatNo: 199, row: 1, col: 2 }, { seatNo: 193, row: 1, col: 5 },
      { seatNo: 198, row: 2, col: 2 }, { seatNo: 192, row: 2, col: 5 },
      { seatNo: 197, row: 4, col: 2 }, { seatNo: 195, row: 4, col: 5 },
      { seatNo: 196, row: 5, col: 2 }, { seatNo: 194, row: 5, col: 5 },
      { seatNo: 191, row: 7, col: 2 }, { seatNo: 201, row: 7, col: 5 },
      { seatNo: 190, row: 8, col: 2 }, { seatNo: 200, row: 8, col: 5 },
      { seatNo: 189, row: 10, col: 2 }, { seatNo: 187, row: 10, col: 5 },
      { seatNo: 188, row: 11, col: 2 }, { seatNo: 186, row: 11, col: 5 },
      { seatNo: 183, row: 13, col: 2 }, { seatNo: 185, row: 13, col: 5 },
      { seatNo: 182, row: 14, col: 2 }, { seatNo: 184, row: 14, col: 5 },
      { seatNo: 181, row: 16, col: 2 }, { seatNo: 177, row: 16, col: 5 },
      { seatNo: 180, row: 17, col: 2 }, { seatNo: 176, row: 17, col: 5 },
      { seatNo: 175, row: 19, col: 2 }, { seatNo: 171, row: 19, col: 5 },
      { seatNo: 174, row: 20, col: 2 }, { seatNo: 170, row: 20, col: 5 },
      { seatNo: 173, row: 22, col: 2 }, { seatNo: 169, row: 22, col: 5 },
      { seatNo: 172, row: 23, col: 2 }, { seatNo: 168, row: 23, col: 5 },
      { seatNo: 167, row: 25, col: 2 }, { seatNo: 166, row: 26, col: 2 },
    ],
  },
  {
    id: "hall3",
    name: "سالن ۳",
    rows: 14,
    cols: 8,
    entrance: { row: 7, col: 1, label: "درب ورودی" },
    slots: [
      { seatNo: 208, row: 1, col: 2 }, { seatNo: 206, row: 1, col: 3 }, { seatNo: 204, row: 1, col: 6 }, { seatNo: 202, row: 1, col: 7 },
      { seatNo: 209, row: 2, col: 2 }, { seatNo: 207, row: 2, col: 3 }, { seatNo: 205, row: 2, col: 6 }, { seatNo: 203, row: 2, col: 7 },
      { seatNo: 221, row: 4, col: 2 }, { seatNo: 219, row: 4, col: 3 }, { seatNo: 214, row: 4, col: 6 }, { seatNo: 216, row: 4, col: 7 },
      { seatNo: 220, row: 5, col: 2 }, { seatNo: 218, row: 5, col: 3 }, { seatNo: 215, row: 5, col: 6 }, { seatNo: 217, row: 5, col: 7 },
      { seatNo: 222, row: 7, col: 6 }, { seatNo: 224, row: 7, col: 7 },
      { seatNo: 223, row: 8, col: 6 }, { seatNo: 225, row: 8, col: 7 },
      { seatNo: 232, row: 10, col: 2 }, { seatNo: 230, row: 10, col: 3 }, { seatNo: 228, row: 10, col: 6 }, { seatNo: 226, row: 10, col: 7 },
      { seatNo: 233, row: 11, col: 2 }, { seatNo: 231, row: 11, col: 3 }, { seatNo: 229, row: 11, col: 6 }, { seatNo: 227, row: 11, col: 7 },
      { seatNo: 234, row: 13, col: 2 }, { seatNo: 236, row: 13, col: 3 }, { seatNo: 238, row: 13, col: 6 }, { seatNo: 240, row: 13, col: 7 },
      { seatNo: 235, row: 14, col: 2 }, { seatNo: 237, row: 14, col: 3 }, { seatNo: 239, row: 14, col: 6 }, { seatNo: 241, row: 14, col: 7 },
    ],
  },
  {
    id: "olympiad",
    name: "سالن المپیاد",
    rows: 9,
    cols: 8,
    entrance: { row: 8, col: 4, label: "درب ورود" },
    slots: [
      { seatNo: 107, row: 1, col: 2 }, { seatNo: 101, row: 1, col: 5 }, { seatNo: 103, row: 1, col: 6 }, { seatNo: 105, row: 1, col: 7 },
      { seatNo: 108, row: 2, col: 2 }, { seatNo: 102, row: 2, col: 5 }, { seatNo: 104, row: 2, col: 6 }, { seatNo: 106, row: 2, col: 7 },
      { seatNo: 109, row: 4, col: 2 }, { seatNo: 115, row: 4, col: 5 }, { seatNo: 113, row: 4, col: 6 }, { seatNo: 111, row: 4, col: 7 },
      { seatNo: 110, row: 5, col: 2 }, { seatNo: 116, row: 5, col: 5 }, { seatNo: 114, row: 5, col: 6 }, { seatNo: 112, row: 5, col: 7},
      { seatNo: 119, row: 7, col: 2 },
      { seatNo: 120, row: 8, col: 2 }, { seatNo: 117, row: 8, col: 7 },
      { seatNo: 118, row: 9, col: 7 },
    ],
  },
];

export const DEFAULT_HALL: HallId = "hall1";

export function isHallId(value: string | null | undefined): value is HallId {
  return SEAT_HALLS.some((hall) => hall.id === value);
}

export function getHall(id: HallId | string | null | undefined): SeatHall {
  return SEAT_HALLS.find((hall) => hall.id === id) ?? SEAT_HALLS[0];
}

export const SEAT_SLOTS: SeatSlot[] = SEAT_HALLS.flatMap((hall) => hall.slots);

export const SEAT_NUMBERS: number[] = SEAT_SLOTS.map((slot) => slot.seatNo);

const SEAT_HALL_BY_NUMBER: Map<number, HallId> = new Map(
  SEAT_HALLS.flatMap((hall) => hall.slots.map((slot) => [slot.seatNo, hall.id] as const)),
);

export function hallForSeat(seatNo: number): HallId | null {
  return SEAT_HALL_BY_NUMBER.get(seatNo) ?? null;
}

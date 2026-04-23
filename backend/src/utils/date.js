import dayjs from "dayjs";

const DAY_INDEX_TO_WEEKDAY = {
  0: "SUNDAY",
  1: "MONDAY",
  2: "TUESDAY",
  3: "WEDNESDAY",
  4: "THURSDAY",
  5: "FRIDAY",
  6: "SATURDAY"
};

export function toWeekdayKey(dateInput) {
  const dayIndex = dayjs(dateInput).day();
  return DAY_INDEX_TO_WEEKDAY[dayIndex];
}

import { useContext } from "react";
import { DailyFiveContext } from "../context/DailyFiveContext";

export function useDailyFive() {
  const ctx = useContext(DailyFiveContext);
  if (!ctx) {
    throw new Error("useDailyFive must be used inside DailyFiveProvider");
  }
  return ctx;
}

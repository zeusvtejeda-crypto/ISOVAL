"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
type Ctx = { occasion: string | null; setOccasion: (id: string | null) => void };
const C = createContext<Ctx>({ occasion: null, setOccasion: () => {} });
export const useOccasion = () => useContext(C);
export function OccasionProvider({ children }: { children: ReactNode }) {
  const [occasion, setOccasion] = useState<string | null>(null);
  return <C.Provider value={{ occasion, setOccasion }}>{children}</C.Provider>;
}

"use client";
import { useSearchParams } from "next/navigation";
import MenuView from "@/components/MenuView";
export default function MenuClient() { const c = useSearchParams().get("c") ?? "todo"; return <MenuView key={c} initial={c} />; }

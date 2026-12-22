"use client";
import { useSearchParams } from "next/navigation";
import MenuView from "@/components/MenuView";
import type { Item } from "@/lib/menu";
export default function MenuClient({ items, order }: { items: Item[]; order: string[] }) { const c = useSearchParams().get("c") ?? "todo"; return <MenuView key={c} initial={c} items={items} order={order} />; }

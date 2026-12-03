"use client";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { generalMessage, hasPhone, waLink } from "@/lib/whatsapp";

export default function FloatingCTA() {
  const { count, setOpen, open } = useCart();
  if (open) return null;
  return (
    <>
      {hasPhone() && (
        <a href={waLink(generalMessage)} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp" data-cursor
          className="glass fixed bottom-6 right-6 z-40 hidden h-14 w-14 place-items-center rounded-full text-[#25D366] transition hover:scale-110 md:grid"><MessageCircle size={26} /></a>
      )}
      {/* CTA persistente móvil */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex gap-2 p-3 md:hidden">
        <button data-cart-target onClick={() => setOpen(true)} className="btn btn-gold flex-1 justify-center !py-4"><ShoppingBag size={16} aria-hidden />Hacer mi pedido{count > 0 && ` (${count})`}</button>
        {hasPhone() && <a href={waLink(generalMessage)} target="_blank" rel="noopener" aria-label="WhatsApp" className="glass grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full text-[#25D366]"><MessageCircle size={22} /></a>}
      </div>
    </>
  );
}

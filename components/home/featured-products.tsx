"use client";

import { useEffect, useRef } from "react";

import { ProductGrid } from "@/components/storefront/product-grid";
import type { CatalogProduct } from "@/lib/catalog";

type Props = {
  products: CatalogProduct[];
};

// Touch and trackpad swipe natively (CSS scroll-snap); this adds mouse drag. No arrows by design.
export function FeaturedProducts({ products }: Props) {
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    // Looked up per gesture: ProductGrid swaps its track element after loading.
    let track: HTMLElement | null = null;
    let startX = 0;
    let startScroll = 0;
    let down = false;
    let moved = false;

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      track = (event.target as HTMLElement).closest<HTMLElement>(".js-product-opt-view");
      if (!track) return;
      down = true;
      moved = false;
      startX = event.clientX;
      startScroll = track.scrollLeft;
    };

    const onMove = (event: PointerEvent) => {
      if (!down || !track) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        moved = true;
        track.classList.add("is-dragging");
      }
      track.scrollLeft = startScroll - dx;
    };

    const onUp = () => {
      if (!down || !track) return;
      down = false;
      if (!moved) return;
      // Removing the class re-enables CSS scroll-snap, which settles on the nearest item.
      track.classList.remove("is-dragging");
    };

    // A drag must not also open the product link.
    const onClick = (event: MouseEvent) => {
      if (moved) {
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      }
    };

    const onDragStart = (event: DragEvent) => event.preventDefault();

    shell.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    shell.addEventListener("click", onClick, true);
    shell.addEventListener("dragstart", onDragStart);

    return () => {
      shell.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      shell.removeEventListener("click", onClick, true);
      shell.removeEventListener("dragstart", onDragStart);
    };
  }, []);

  return (
    <div ref={shellRef}>
      <ProductGrid products={products} showCta={false} />
    </div>
  );
}

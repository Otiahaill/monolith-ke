"use client";

import { useEffect } from "react";
import { formatKes } from "@/lib/money";
import { buildOrderMessage, whatsappHref } from "@/lib/whatsapp";
import { useStore } from "./StoreProvider";

export function FloatingBag() {
  const { bagCount, subtotalKes, setDrawerOpen, pulse } = useStore();

  useEffect(() => {
    document.body.classList.toggle("has-bag", bagCount >= 1);
    return () => document.body.classList.remove("has-bag");
  }, [bagCount]);

  if (bagCount < 1) return null;
  return (
    <button
      className={`floating-bag ${pulse ? "pulse" : ""}`}
      type="button"
      data-testid="floating-bag"
      onClick={() => setDrawerOpen(true)}
    >
      Bag ({bagCount}) · {formatKes(subtotalKes)} · Complete Purchase →
    </button>
  );
}

export function BagDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    items,
    updateQuantity,
    removeItem,
    delivery,
    setDelivery,
    subtotalKes,
    deliveryKes,
    totalKes,
    customerName,
    setCustomerName,
    deliveryArea,
    setDeliveryArea,
    settings,
  } = useStore();

  if (!drawerOpen) return null;

  const message = buildOrderMessage({
    items,
    delivery,
    subtotalKes,
    deliveryKes,
    totalKes,
    customerName,
    deliveryArea,
  });
  const href = whatsappHref(settings.whatsappNumber, message);
  const nairobiFee = subtotalKes >= 4500 ? "FREE" : "KES 300";

  return (
    <>
      <button className="drawer-backdrop" aria-label="Close bag" onClick={() => setDrawerOpen(false)} />
      <aside className="drawer" data-testid="bag-drawer" aria-label="Order bag">
        <div className="drawer-body">
          <div className="section-head">
            <h2>Order bag</h2>
            <button className="icon-btn" type="button" onClick={() => setDrawerOpen(false)}>
              Close
            </button>
          </div>
          {items.length === 0 ? <p className="muted">Your bag is empty.</p> : null}
          {items.map((item) => (
            <div className="bag-line" key={item.key} data-testid={`bag-line-${item.key}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt="" />
              <div className="stack">
                <strong>{item.name}</strong>
                <span className="muted">{item.variantLabel}</span>
                {item.preorderNote ? <span className="note">{item.preorderNote}</span> : null}
                <span>{formatKes(item.unitPriceKes)}</span>
                <div className="qty">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name}`}
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button type="button" onClick={() => removeItem(item.key)}>
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}

          <fieldset className="stack">
            <legend>Delivery</legend>
            <label>
              <input
                type="radio"
                name="delivery"
                checked={delivery === "nairobi"}
                onChange={() => setDelivery("nairobi")}
              />{" "}
              Core Nairobi — {nairobiFee}
            </label>
            <label>
              <input
                type="radio"
                name="delivery"
                checked={delivery === "upcountry"}
                onChange={() => setDelivery("upcountry")}
              />{" "}
              Outskirts / Upcountry — KES 450
            </label>
            <label>
              <input
                type="radio"
                name="delivery"
                checked={delivery === "pickup"}
                onChange={() => setDelivery("pickup")}
              />{" "}
              Studio Pickup — Free
            </label>
          </fieldset>

          <label className="stack">
            Name (optional)
            <input
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
            />
          </label>
          <label className="stack">
            Delivery area (optional)
            <input
              type="text"
              value={deliveryArea}
              onChange={(event) => setDeliveryArea(event.target.value)}
            />
          </label>
        </div>
        <div className="drawer-footer">
          <div className="stack" data-testid="bag-totals">
            <div>Subtotal: {formatKes(subtotalKes)}</div>
            <div>Delivery: {deliveryKes === 0 ? "Free" : formatKes(deliveryKes)}</div>
            <strong>Total: {formatKes(totalKes)}</strong>
          </div>
          <a
            className="btn btn-amber"
            data-testid="complete-purchase-whatsapp"
            href={items.length ? href : undefined}
            target="_blank"
            rel="noreferrer"
          >
            Complete Purchase on WhatsApp
          </a>
        </div>
      </aside>
    </>
  );
}

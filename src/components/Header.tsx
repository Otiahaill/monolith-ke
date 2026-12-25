"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandMark } from "./BrandMark";
import { useStore } from "./StoreProvider";

const links = [
  { href: "/#candles", label: "Candles" },
  { href: "/#lamps", label: "Lamps" },
  { href: "/b2b", label: "B2B & Hospitality" },
  { href: "/craft", label: "Craft & Refills" },
  { href: "/faq", label: "FAQ" },
];

export function Header() {
  const { theme, toggleTheme, bagCount, setDrawerOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link className="brand" aria-label="Monolith KE home" href="/">
          <BrandMark className="brand-mark" />
          <span className="brand-name">
            MONOLITH
            <br />
            KE
          </span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Toggle colour mode">
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button className="bag-btn" type="button" onClick={() => setDrawerOpen(true)}>
            Bag ({bagCount})
          </button>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className={`mobile-nav wrap ${menuOpen ? "open" : ""}`} aria-label="Mobile">
        {links.map((link) => (
          <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

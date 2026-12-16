"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

const links = [
  { href: "/home", label: "Home" },
  { href: "/tv/trending", label: "TV Shows" },
  { href: "/trending", label: "Trending" },
  { href: "/popular", label: "Popular" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/dashboard", label: "My List" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname() || "";
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Pages that start with a big banner: the navbar floats over it
  const overlay = pathname === "/home" || pathname.startsWith("/movie/") || /^\/tv\/\d+/.test(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const solid = !overlay || scrolled || isOpen;

  return (
    <nav
      className={`${overlay ? "fixed inset-x-0 top-0" : "sticky top-0"} z-40 text-white transition-colors duration-300 ${
        solid ? "bg-[#0a0a0b]" : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between gap-8 px-6 sm:px-10">
        <div className="flex items-center gap-10">
          <Link href="/home" className="text-2xl font-extrabold uppercase tracking-tight text-red-600">
            MovieHub
          </Link>
          <div className="hidden items-center gap-5 text-sm lg:flex">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition hover:text-zinc-300 ${active ? "font-semibold text-white" : "text-zinc-300"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="rounded bg-red-600 px-4 py-1.5 text-sm font-semibold transition hover:bg-red-500">
            Sign In
          </Link>
          <Link href="/signup" className="text-sm text-zinc-300 transition hover:text-white">
            Sign Up
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <FiX size={26} /> : <FiMenu size={26} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-white/10 bg-[#0a0a0b] lg:hidden">
          <div className="flex flex-col px-6 py-3 sm:px-10">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`border-b border-white/5 py-3 ${pathname === link.href ? "font-semibold text-white" : "text-zinc-300"}`}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex gap-3 py-4">
              <Link href="/login" className="flex-1 rounded bg-red-600 py-3 text-center font-semibold">
                Sign In
              </Link>
              <Link href="/signup" className="flex-1 rounded border border-white/20 py-3 text-center font-semibold">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
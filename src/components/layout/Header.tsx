"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useCart } from "@/components/CartProvider";

const navigation = [
  { name: "Γάμος", href: "/prosklitria/gamou" },
  { name: "Βάπτιση", href: "/prosklitria/vaptisis" },
  { name: "Παιδικό Πάρτυ", href: "/prosklitria/paidiko-party" },
  { name: "Εταιρική Πρόσκληση", href: "/prosklitria/etairiki" },
  { name: "Blog", href: "/blog" },
  { name: "Επικοινωνία", href: "/epikoinonia" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const { count } = useCart();

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setIsLoggedIn(!!data.customer);
        if (data.customer?.name) setCustomerName(data.customer.name);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClick = () => setUserMenuOpen(false);
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [userMenuOpen]);

  return (
    <header className="border-b border-gray-100 bg-white/95 backdrop-blur-md sticky top-0 z-50">
      {/* Main nav */}
      <nav className="mx-auto max-w-7xl px-4">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="Envelove.gr"
              width={180}
              height={50}
              className="h-12 w-auto"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="px-3 py-2 rounded-lg text-gray-600 hover:text-teal-600 hover:bg-gray-50 font-medium text-base transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-3">
            {/* Account */}
            <div className="relative">
              <button
                onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}
                className="text-gray-500 hover:text-teal-600 p-1.5"
                aria-label={isLoggedIn ? "Ο λογαριασμός μου" : "Σύνδεση"}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 z-50">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-lg py-2 min-w-48">
                    {isLoggedIn ? (
                      <>
                        {customerName && (
                          <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">{customerName}</div>
                        )}
                        <Link href="/account" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>Ο λογαριασμός μου</Link>
                        <Link href="/account?tab=orders" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>Οι παραγγελίες μου</Link>
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button
                            onClick={async () => { setUserMenuOpen(false); await fetch("/api/auth/logout", { method: "POST" }); setIsLoggedIn(false); setCustomerName(""); window.location.href = "/"; }}
                            className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                          >Αποσύνδεση</button>
                        </div>
                      </>
                    ) : (
                      <>
                        <Link href="/auth/login" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>Σύνδεση</Link>
                        <Link href="/auth/login" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>Εγγραφή</Link>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart */}
            <Link href="/cart" className="text-gray-500 hover:text-teal-600 relative p-1.5" aria-label="Καλάθι">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-teal-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{count}</span>
              )}
            </Link>

            {/* Mobile menu */}
            <button className="lg:hidden text-gray-500 p-1.5" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Μενού">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                {mobileOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 py-4 space-y-1">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href} className="block py-2 text-gray-600 font-medium" onClick={() => setMobileOpen(false)}>{item.name}</Link>
            ))}
            <div className="border-t border-gray-100 mt-2 pt-2">
              {isLoggedIn ? (
                <>
                  <Link href="/account" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Ο λογαριασμός μου</Link>
                  <button onClick={async () => { setMobileOpen(false); await fetch("/api/auth/logout", { method: "POST" }); setIsLoggedIn(false); setCustomerName(""); window.location.href = "/"; }} className="block py-2 text-red-600">Αποσύνδεση</button>
                </>
              ) : (
                <Link href="/auth/login" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Σύνδεση / Εγγραφή</Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

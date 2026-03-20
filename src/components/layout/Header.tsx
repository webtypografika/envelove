"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useCart } from "@/components/CartProvider";

const navigation = [
  {
    name: "Σφραγίδες",
    href: "/sfragides",
    children: [
      { name: "Αυτόματες", href: "/sfragides/aftomates" },
      { name: "Στρογγυλές", href: "/sfragides/stroggyles" },
      { name: "Τσέπης", href: "/sfragides/tsepis" },
      { name: "Τετράγωνες", href: "/sfragides/tetragones" },
      { name: "Στυλό", href: "/sfragides/stylo" },
    ],
  },
  { name: "Επιγραφές", href: "/sfragides/epigrafes" },
  { name: "QR Generator", href: "/qr-generator" },
  { name: "Blog", href: "/blog" },
  { name: "Επικοινωνία", href: "/epikoinonia" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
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

  // Close user menu when clicking outside
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClick = () => setUserMenuOpen(false);
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [userMenuOpen]);

  return (
    <header className="border-b border-gray-200 bg-white">
      {/* Top bar */}
      <div className="bg-gray-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-2.5 flex justify-between items-center">
          <span className="text-sm sm:text-base font-medium tracking-wide">Αποστολή εντός 24 ωρών - Πανελλαδικά</span>
          <div className="hidden sm:flex gap-5 items-center text-sm sm:text-base">
            <a href="tel:2106728760" className="hover:text-gray-300 flex items-center gap-1.5">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5.5 3H8.5L10 7.5L7.5 9C8.57 11.07 10.93 13.43 13 14.5L14.5 12L19 13.5V16.5C19 17.88 17.88 19 16.5 19C8.5 19 1 11.5 1 3.5C1 2.12 2.12 1 3.5 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              210 67 28 760
            </a>
            <a href="mailto:orders@stamp.gr" className="hover:text-gray-300 flex items-center gap-1.5">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M2 6L10 12L18 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              orders@stamp.gr
            </a>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="mx-auto max-w-7xl px-4">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="Stamp.gr - Σφραγίδες Online"
              width={200}
              height={56}
              className="h-14 w-auto"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navigation.map((item) =>
              item.children ? (
                <div
                  key={item.name}
                  className="relative"
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <Link
                    href={item.href}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-semibold text-[15px] transition-colors"
                  >
                    {item.name}
                    <svg className="w-3.5 h-3.5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                    </svg>
                  </Link>
                  {dropdownOpen && (
                    <div className="absolute left-0 top-full pt-1 z-50">
                      <div className="bg-white border border-gray-200 rounded-xl shadow-xl py-2 min-w-52">
                        {item.children.map((child) => (
                          <Link
                            key={child.name}
                            href={child.href}
                            className="block px-5 py-2.5 text-gray-600 hover:bg-blue-50 hover:text-blue-700 font-medium text-[15px] transition-colors"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.name}
                  href={item.href}
                  className="px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-semibold text-[15px] transition-colors"
                >
                  {item.name}
                </Link>
              )
            )}
          </div>

          {/* Cart + Account */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}
                className="text-gray-600 hover:text-blue-600 flex items-center gap-1.5"
                aria-label={isLoggedIn ? "Ο λογαριασμός μου" : "Σύνδεση / Εγγραφή"}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                <span className="hidden lg:inline text-sm font-medium">
                  {isLoggedIn ? (customerName || "Λογαριασμός") : "Σύνδεση"}
                </span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 z-50">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-lg py-2 min-w-48">
                    {isLoggedIn ? (
                      <>
                        {customerName && (
                          <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">
                            {customerName}
                          </div>
                        )}
                        <Link
                          href="/account"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                          </svg>
                          Ο λογαριασμός μου
                        </Link>
                        <Link
                          href="/account?tab=orders"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                          </svg>
                          Οι παραγγελίες μου
                        </Link>
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button
                            onClick={async () => {
                              setUserMenuOpen(false);
                              await fetch("/api/auth/logout", { method: "POST" });
                              setIsLoggedIn(false);
                              setCustomerName("");
                              window.location.href = "/";
                            }}
                            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                            </svg>
                            Αποσύνδεση
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/auth/login"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                          </svg>
                          Σύνδεση
                        </Link>
                        <Link
                          href="/auth/login"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM4 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 10.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
                          </svg>
                          Εγγραφή
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            <Link
              href="/cart"
              className="text-gray-600 hover:text-blue-600 relative"
              aria-label="Καλάθι"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
              </svg>
              {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              className="md:hidden text-gray-600"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Μενού"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            {navigation.map((item) => (
              <div key={item.name}>
                <Link
                  href={item.href}
                  className="block py-2 text-gray-700 font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.name}
                </Link>
                {item.children?.map((child) => (
                  <Link
                    key={child.name}
                    href={child.href}
                    className="block py-1.5 pl-4 text-gray-500"
                    onClick={() => setMobileOpen(false)}
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            ))}
            <div className="border-t border-gray-100 mt-2 pt-2">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/account"
                    className="block py-2 text-gray-700 font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Ο λογαριασμός μου
                  </Link>
                  <Link
                    href="/account?tab=orders"
                    className="block py-1.5 pl-4 text-gray-500"
                    onClick={() => setMobileOpen(false)}
                  >
                    Οι παραγγελίες μου
                  </Link>
                  <button
                    onClick={async () => {
                      setMobileOpen(false);
                      await fetch("/api/auth/logout", { method: "POST" });
                      setIsLoggedIn(false);
                      setCustomerName("");
                      window.location.href = "/";
                    }}
                    className="block py-1.5 pl-4 text-red-600"
                  >
                    Αποσύνδεση
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="block py-2 text-gray-700 font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Σύνδεση
                  </Link>
                  <Link
                    href="/auth/login"
                    className="block py-1.5 pl-4 text-gray-500"
                    onClick={() => setMobileOpen(false)}
                  >
                    Εγγραφή
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

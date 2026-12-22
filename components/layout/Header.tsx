"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/content/site-config";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  // Which group is expanded in the phone menu (one at a time).
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);

  function closeMobileMenu() {
    setMobileOpen(false);
    setMobileGroup(null);
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleDropdownKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      setOpenMenu(null);
      const trigger = e.currentTarget.querySelector<HTMLElement>("a, button");
      trigger?.focus();
    }
  }

  // Esc closes the phone menu wherever focus is in the header, and puts focus back on the ☰ button.
  function handleHeaderKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "Escape" && mobileOpen) {
      closeMobileMenu();
      e.currentTarget.querySelector<HTMLElement>('[aria-controls="mobile-menu"]')?.focus();
    }
  }

  function handleDropdownBlur(e: React.FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setOpenMenu(null);
    }
  }

  return (
    <>
      <div className="bg-primary-600 px-4 py-2 text-center text-sm font-medium text-white print:hidden">
        <span className="hidden sm:inline">
          Quest Preferred Site &middot; eScreen Top Site &middot; LabCorp Collection Site
        </span>
        <span className="sm:hidden">Quest Preferred &middot; eScreen Top &middot; LabCorp Site</span>
      </div>

      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        onKeyDown={handleHeaderKeyDown}
        className={`sticky top-0 z-50 w-full transition-all duration-300 print:hidden ${
          scrolled
            ? "border-b border-slate-200/60 bg-white/90 shadow-lg backdrop-blur-xl"
            : "bg-white/60 backdrop-blur-md"
        }`}
      >
        {/* Wider than .container-wide so the logo, full menu, phone number and button fit on one row. */}
        <div className="mx-auto flex h-16 w-full max-w-[88rem] items-center justify-between gap-6 px-4 sm:px-6 lg:h-20 lg:px-8">
          <Link href="/" className="group flex flex-shrink-0 items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="Testology, Inc. logo"
              width={44}
              height={44}
              className="rounded-full shadow-lg shadow-primary-500/20 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display-bolt whitespace-nowrap text-lg font-bold text-slate-900 lg:text-xl">
                Testology, Inc.
              </span>
              <span className="whitespace-nowrap text-[10px] font-medium tracking-wide text-slate-500 lg:text-xs">
                NORMALIZED SCIENTIFIC PRECISION
              </span>
            </div>
          </Link>

          {/* Full menu from 1280px; below that it's in the ☰ menu (it doesn't fit next to the logo). */}
          <nav className="hidden shrink-0 items-center gap-4 xl:flex">
            {siteConfig.primaryNav.map((link) =>
              link.children ? (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(link.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                  onFocus={() => setOpenMenu(link.label)}
                  onBlur={handleDropdownBlur}
                  onKeyDown={handleDropdownKeyDown}
                >
                  <Link
                    href={link.href}
                    aria-haspopup="true"
                    aria-expanded={openMenu === link.label}
                    className="nav-link flex items-center gap-1 whitespace-nowrap py-2 text-[13px]"
                  >
                    {link.label}
                    <ChevronDown className="h-3.5 w-3.5 flex-shrink-0" />
                  </Link>
                  <AnimatePresence>
                    {openMenu === link.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-0 top-full mt-1 w-max min-w-64 rounded-xl border border-slate-100 bg-white p-2 shadow-2xl"
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block whitespace-nowrap rounded-lg px-4 py-2.5 text-sm text-slate-600 transition-colors hover:bg-primary-50 hover:text-primary-600"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="nav-link whitespace-nowrap py-2 text-[13px]"
                >
                  {link.label}
                </Link>
              ),
            )}

            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("more")}
              onMouseLeave={() => setOpenMenu(null)}
              onFocus={() => setOpenMenu("more")}
              onBlur={handleDropdownBlur}
              onKeyDown={handleDropdownKeyDown}
            >
              <button
                aria-haspopup="true"
                aria-expanded={openMenu === "more"}
                className="nav-link flex items-center gap-1 whitespace-nowrap py-2 text-[13px]"
              >
                More
                <ChevronDown className="h-3.5 w-3.5 flex-shrink-0" />
              </button>
              <AnimatePresence>
                {openMenu === "more" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-1 w-64 rounded-xl border border-slate-100 bg-white p-2 shadow-2xl"
                  >
                    {siteConfig.moreNav.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block whitespace-nowrap rounded-lg px-4 py-2.5 text-sm text-slate-600 transition-colors hover:bg-primary-50 hover:text-primary-600"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* ml-auto keeps the button beside the ☰ button while the menu is collapsed (1024–1279px). */}
          <div className="ml-auto hidden flex-shrink-0 items-center gap-4 lg:flex xl:ml-2">
            <a
              href={`tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`}
              className="hidden items-center whitespace-nowrap text-sm font-semibold text-slate-700 transition-colors hover:text-primary-600 min-[1400px]:flex"
            >
              <Phone className="mr-2 h-4 w-4 flex-shrink-0" />
              <span>{siteConfig.contact.tollFree}</span>
            </a>
            <Button
              asChild
              className="whitespace-nowrap rounded-xl bg-primary-600 px-5 shadow-lg shadow-primary-500/30 hover:bg-primary-700"
            >
              <Link href="/contact">Book Appointment</Link>
            </Button>
          </div>

          <button
            className="-mr-2 flex h-11 w-11 items-center justify-center text-slate-700 xl:hidden"
            onClick={() => (mobileOpen ? closeMobileMenu() : setMobileOpen(true))}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              id="mobile-menu"
              className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-slate-100 bg-white xl:hidden"
            >
              {/* Groups are collapsed so the whole menu fits on a phone screen: the group name opens its hub page,
                  the chevron beside it shows the pages inside. */}
              <div className="container-wide flex flex-col py-3">
                {[
                  ...siteConfig.primaryNav,
                  { label: "More", href: "", children: siteConfig.moreNav },
                ].map((link) => {
                  const expanded = mobileGroup === link.label;
                  const groupId = `mobile-group-${link.label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
                  return (
                    <div key={link.label} className="border-b border-slate-100 last:border-b-0">
                      <div className="flex items-center">
                        {link.href ? (
                          <Link
                            href={link.href}
                            onClick={closeMobileMenu}
                            className="flex min-h-12 flex-1 items-center rounded-lg px-3 text-base font-semibold text-slate-800 transition-colors hover:text-primary-600"
                          >
                            {link.label}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setMobileGroup(expanded ? null : link.label)}
                            aria-expanded={expanded}
                            aria-controls={groupId}
                            className="flex min-h-12 flex-1 items-center rounded-lg px-3 text-left text-base font-semibold text-slate-800"
                          >
                            {link.label}
                          </button>
                        )}
                        {link.children && (
                          <button
                            type="button"
                            onClick={() => setMobileGroup(expanded ? null : link.label)}
                            aria-expanded={expanded}
                            aria-controls={groupId}
                            aria-label={`${expanded ? "Hide" : "Show"} ${link.label} pages`}
                            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-50"
                          >
                            <ChevronDown className={`h-5 w-5 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden />
                          </button>
                        )}
                      </div>
                      {link.children && expanded && (
                        <div id={groupId} className="mb-2 ml-3 flex flex-col border-l-2 border-primary-100 pl-2">
                          {link.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={closeMobileMenu}
                              className="flex min-h-11 items-center rounded-lg px-3 text-sm text-slate-600 hover:bg-primary-50 hover:text-primary-700"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className="mt-2 flex flex-col gap-3 border-t border-slate-100 pt-3">
                  <a
                    href={`tel:+1${siteConfig.contact.tollFree.replace(/-/g, "")}`}
                    className="flex min-h-11 items-center gap-2 px-4 text-sm font-semibold text-slate-700"
                  >
                    <Phone className="h-4 w-4" />
                    {siteConfig.contact.tollFree}
                  </a>
                  <Button asChild className="h-12 w-full rounded-xl bg-primary-600 text-base hover:bg-primary-700">
                    <Link href="/contact" onClick={closeMobileMenu}>
                      Book Appointment
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
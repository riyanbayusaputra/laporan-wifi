"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";

const menu = [
  { href: "/aktivasi", label: "Aktivasi" },
  { href: "/laporan", label: "Laporan" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="header no-print">
      <div className="header-inner">
        <div className="header-left">
          <div className="brand">
            <div className="logo">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M5 12.5a10 10 0 0 1 14 0" />
                <path d="M8.5 16a5 5 0 0 1 7 0" />
                <path d="M12 19.5h.01" />
              </svg>
            </div>
            <span className="brand-name">Aktivasi WiFi</span>
          </div>

          <nav className="nav">
            {menu.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className={pathname.startsWith(m.href) ? "active" : ""}
              >
                {m.label}
              </Link>
            ))}
          </nav>
        </div>

        <LogoutButton />
      </div>
    </header>
  );
}
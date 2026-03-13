
"use client";

import { usePathname } from "next/navigation";
import NavberBottom from "@/components/NavbarBottom";

export default function BottomNavWrapper() {
  const pathname = usePathname();

  // ❌ যদি /admin দিয়ে route শুরু হয় → Bottom Navbar দেখাবো না
  const hideOnAdmin = pathname.startsWith("/admin");

  if (hideOnAdmin) return null;

  return <NavberBottom />;
}

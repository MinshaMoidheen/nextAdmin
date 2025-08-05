"use client";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "@/context/ThemeContext";
import { MenuIcon, NotificationIcon, SearchIcon } from "@/icons";
import { useRouter } from "next/navigation";
import { clearUserData } from "../utils/auth";
import NotificationDropdown from "../components/header/NotificationDropdown";
import { ThemeToggleButton } from "../components/common/ThemeToggleButton";
import UserDropdown from "../components/header/UserDropdown";
import Image from "next/image";
import Link from "next/link";

export default function AppHeader() {
  const { toggleSidebar, isMobileOpen, isExpanded, isHovered } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleLogout = () => {
    clearUserData();
    router.push('/signin');
  };

  const handleToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      // For mobile, we'll use the existing toggle
      toggleSidebar();
    }
  };

  // Dynamic class for main content margin based on sidebar state
  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
    ? "lg:ml-[290px]"
    : "lg:ml-[90px]";

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between bg-white px-4 py-3 shadow-sm dark:bg-gray-900 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 w-9"
        >
          <MenuIcon className="h-4 w-4" />
          <span className="sr-only">Toggle sidebar</span>
        </button>
        
        {/* Mobile Logo */}
        <Link href="/" className="lg:hidden">
          <Image
            width={154}
            height={32}
            className="dark:hidden"
            src="/images/logo/logo.svg"
            alt="Logo"
          />
          <Image
            width={154}
            height={32}
            className="hidden dark:block"
            src="/images/logo/logo-dark.svg"
            alt="Logo"
          />
        </Link>

        {/* Desktop Search */}
        <div className="relative hidden w-72 lg:block">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
          <input
            type="text"
            placeholder="Search or type command..."
            className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 py-1 pl-9 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-800 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400 xl:w-[430px]"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <ThemeToggleButton />
        <NotificationDropdown />
        <UserDropdown onLogout={handleLogout} />
      </div>
    </header>
  );
}

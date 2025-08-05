"use client";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "@/context/ThemeContext";
import { MenuIcon, NotificationIcon, SearchIcon } from "@/icons";
import { useRouter } from "next/navigation";
import { clearUserData } from "../../utils/auth";
import NotificationDropdown from "../header/NotificationDropdown";
import UserDropdown from "../header/UserDropdown";
import { ThemeToggleButton } from "../common/ThemeToggleButton";

export default function AppHeader() {
  const { toggleSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleLogout = () => {
    clearUserData();
    router.push('/signin');
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between bg-white px-4 py-3 shadow-sm dark:bg-gray-900 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 w-9"
        >
          <MenuIcon className="h-4 w-4" />
          <span className="sr-only">Toggle sidebar</span>
        </button>
        <div className="relative hidden w-72 lg:block">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="h-9 w-full rounded-md border border-gray-200 bg-white px-3 py-1 pl-9 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-800 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400"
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
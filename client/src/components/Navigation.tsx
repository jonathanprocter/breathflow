/*
 * Navigation - Bottom tab bar on mobile, side nav on desktop
 * Design: Organic Biomorphism - frosted glass, organic shapes
 */

import { Link, useLocation } from "wouter";
import { Wind, BookOpen, History, GraduationCap, Home } from "lucide-react";

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/protocols", label: "Protocols", icon: Wind },
  { path: "/history", label: "History", icon: History },
  { path: "/learn", label: "Learn", icon: GraduationCap },
];

export default function Navigation() {
  const [location] = useLocation();

  // Hide nav during active sessions
  if (location.startsWith("/session/")) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-panel border-t border-white/5 safe-area-bottom lg:top-0 lg:bottom-auto lg:border-b lg:border-t-0">
      <div className="container flex items-center justify-around lg:justify-start lg:gap-8 py-2 lg:py-3">
        <Link href="/" className="hidden lg:flex items-center gap-2 mr-8">
          <Wind className="w-5 h-5 text-calm" />
          <span className="font-display text-lg text-foreground">BreathFlow</span>
        </Link>
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col lg:flex-row items-center gap-0.5 lg:gap-2 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                isActive
                  ? "text-calm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] lg:text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

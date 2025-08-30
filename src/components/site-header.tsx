"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserProfile } from "@/components/auth/user-profile";
import { ModeToggle } from "./ui/mode-toggle";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Shield, 
  Menu, 
  Search, 
  BarChart3, 
  AlertTriangle, 
  FileText,
  Home,
  Activity
} from "lucide-react";
import { useState } from "react";
import { useSession, signIn } from "@/lib/auth-client";

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHomePage = pathname === '/';
  const isDashboard = pathname.startsWith('/dashboard');

  const handleSignIn = async () => {
    await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  };

  // Main navigation items for marketing pages
  const mainNavItems = [
    { href: "#features", label: "Features" },
    { href: "#solutions", label: "Solutions" },
    { href: "#pricing", label: "Pricing" },
    { href: "#about", label: "About" },
  ];

  // Dashboard navigation items
  const dashboardNavItems = [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/search", label: "Company Search", icon: Search },
    { href: "/dashboard?tab=network", label: "Network Graph", icon: Activity },
    { href: "/dashboard?tab=risk", label: "Risk Assessment", icon: AlertTriangle },
    { href: "/dashboard?tab=evidence", label: "Evidence", icon: FileText },
    { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <Link
                href="/"
                className="flex items-center gap-3 hover:opacity-90 transition-all duration-200"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 shadow-lg">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    BRITS-AI
                  </span>
                  <span className="text-xs text-gray-500 -mt-1">Compliance Platform</span>
                </div>
              </Link>
            </div>

            {/* Main Navigation - Desktop */}
            {!isDashboard && (
              <nav className="hidden lg:flex items-center space-x-8">
                {mainNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200 relative group"
                  >
                    {item.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-200 group-hover:w-full"></span>
                  </Link>
                ))}
              </nav>
            )}

            {/* Dashboard Navigation - Desktop */}
            {isDashboard && (
              <nav className="hidden lg:flex items-center space-x-1">
                {dashboardNavItems.slice(0, 5).map((item) => {
                  const Icon = item.icon;
                  const isActive = 
                    (item.href === "/dashboard" && pathname === "/dashboard") ||
                    (item.href.includes("tab=") && pathname === "/dashboard");
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-blue-50 text-blue-700 shadow-sm"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
              {/* CTA for non-authenticated users on home page */}
              {isHomePage && !session && (
                <div className="hidden md:flex items-center gap-3">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleSignIn}
                  >
                    Sign In
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={handleSignIn}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    Start Free Trial
                  </Button>
                </div>
              )}

              {/* User Profile */}
              {session && (
                <div className="flex items-center gap-3">
                  {isDashboard && (
                    <Badge variant="outline" className="hidden sm:flex items-center gap-1 text-xs">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      Online
                    </Badge>
                  )}
                  <UserProfile />
                </div>
              )}

              {/* Theme Toggle */}
              <ModeToggle />

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden">
          <div className="fixed inset-0 top-16 bg-black/20 backdrop-blur-sm z-40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-50 bg-white border-b shadow-lg">
            <div className="container mx-auto px-4 py-4">
              {/* Mobile Navigation */}
              {!isDashboard ? (
                <nav className="space-y-4">
                  {mainNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block text-base font-medium text-gray-700 hover:text-blue-600 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  {!session && (
                    <div className="pt-4 border-t space-y-3">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={handleSignIn}
                      >
                        Sign In
                      </Button>
                      <Button 
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600"
                        onClick={handleSignIn}
                      >
                        Start Free Trial
                      </Button>
                    </div>
                  )}
                </nav>
              ) : (
                <nav className="space-y-2">
                  {dashboardNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = 
                      (item.href === "/dashboard" && pathname === "/dashboard") ||
                      (item.href.includes("tab=") && pathname === "/dashboard");
                    
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-blue-50 text-blue-700"
                            : "text-gray-700 hover:bg-gray-50"
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
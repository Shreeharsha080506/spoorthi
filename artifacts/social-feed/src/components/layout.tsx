import { Link, useLocation } from "wouter";
import { Home, Bookmark, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Feed", icon: Home },
    { href: "/saved", label: "Saved", icon: Bookmark },
    { href: "/explore", label: "Explore", icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col sm:flex-row max-w-5xl mx-auto">
      {/* Sidebar Nav (Desktop) */}
      <nav className="hidden sm:flex flex-col w-64 p-6 border-r border-border h-screen sticky top-0">
        <div className="mb-10 px-4">
          <h1 className="text-3xl font-bold text-primary tracking-tight">Moments</h1>
        </div>
        <div className="space-y-2 flex-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-full text-lg font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 min-h-[100dvh] pb-20 sm:pb-0 relative">
        <div className="sm:hidden sticky top-0 bg-background/80 backdrop-blur-xl z-10 p-4 border-b border-border">
          <h1 className="text-2xl font-bold text-primary tracking-tight text-center">Moments</h1>
        </div>
        {children}
      </main>

      {/* Bottom Tab Bar (Mobile) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50 px-6 py-3 safe-area-bottom">
        <div className="flex justify-between items-center max-w-sm mx-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-xl transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { usePlayer } from "@/lib/player";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/quiz", label: "Take a test" },
  { href: "/progress", label: "My progress" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("group flex items-center gap-2.5", className)}>
      <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-primary/40">
        <img
          src="https://imserver-object.becdn.net/im_api/object/5237731264168685/e62cca42-96d0-4fde-acd6-1fc2d27ccaa0.jpg"
          alt="Kalix Quiz"
          className="h-full w-full rounded-full object-contain"
        />
        <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-accent" />
      </span>
      <span className="font-display text-[17px] font-semibold tracking-tight">
        Kalix Quiz
      </span>
    </Link>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const { player, ready, forget } = usePlayer();
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  location === item.href
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {ready && player ? (
              <>
                <span className="hidden max-w-[10rem] truncate text-sm text-muted-foreground sm:block">
                  Playing as <span className="font-medium text-foreground">{player.name}</span>
                </span>
                <button
                  onClick={forget}
                  title="Clear the name saved in this browser"
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  Change name
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90"
              >
                Start a test
              </Link>
            )}
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border/60 px-3 py-1.5 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium",
                location === item.href ? "bg-secondary text-foreground" : "text-muted-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/60 bg-card/30">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-center text-[11px] font-medium tracking-wide text-muted-foreground sm:px-6">
          Made by D.K .Monish  XII D
        </p>
      </footer>
    </div>
  );
}

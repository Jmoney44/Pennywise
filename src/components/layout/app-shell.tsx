"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { navigationItems } from "./navigation-items";
import { createClient } from "@/lib/supabase/client";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? "");
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signOut() {
    setIsSigningOut(true);
    setSignOutError("");
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        setSignOutError(error.message);
        return;
      }
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : "Could not sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="app-shell">
      {isMobileNavOpen && (
        <button
          aria-label="Close navigation menu"
          className="mobile-backdrop"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      <aside className={`sidebar${isMobileNavOpen ? " sidebar-open" : ""}`}>
        <Link
          className="brand"
          href="/"
          onClick={() => setIsMobileNavOpen(false)}
          aria-label="Pennywise home"
        >
          <span className="brand-mark">p</span>
          <span className="brand-name">pennywise<span>.</span></span>
        </Link>

        <div className="nav-caption">WORKSPACE</div>
        <nav aria-label="Main navigation" className="main-navigation">
          {navigationItems.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`nav-link${isActive ? " nav-link-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setIsMobileNavOpen(false)}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">{email.slice(0, 1).toUpperCase() || "U"}</span>
            <div className="sidebar-user-info">
              <strong>{email || "Your account"}</strong>
              <button type="button" onClick={signOut} disabled={isSigningOut}>
                <LogOut size={13} /> {isSigningOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </div>
          {signOutError && <p className="sidebar-auth-error" role="alert">{signOutError}</p>}
          <div className="sidebar-note">
            <span className="sidebar-note-icon">₦</span>
            <div>
              <strong>Made for your money</strong>
              <span>Simple, thoughtful finance.</span>
            </div>
          </div>
          <p className="sidebar-copyright">PERSONAL FINANCE</p>
        </div>
      </aside>

      <div className="main-column">
        <div className="mobile-topbar">
          <Link className="brand brand-compact" href="/" aria-label="Pennywise home">
            <span className="brand-mark">p</span>
            <span className="brand-name">pennywise<span>.</span></span>
          </Link>
          <button
            type="button"
            className="mobile-menu-button"
            aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileNavOpen}
            onClick={() => setIsMobileNavOpen((open) => !open)}
          >
            {isMobileNavOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

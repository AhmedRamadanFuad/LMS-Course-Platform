"use client";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { authClient } from "@/lib/auth-client";
import logo from "@/public/logo.png";
import Link from "next/link";
import UserDropdown from "./UserDropdown";
import Image from "next/image";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Courses", href: "/courses" },
  { name: "Dashboard", href: "/dashboard" },
];

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex min-h-16 items-center px-4 md:px-6 lg:px-8 max-md:justify-between">
        <Link href="/" className="flex items-center gap-2 mr-4">
          <Image src={logo} alt="logo" className="size-9 text-primary" />
          <span className="font-bold">AhmedLMS.</span>
        </Link>
        {/* desktop links */}
        <nav className=" flex md:flex-1 md:items-center md:justify-between">
          <div className="md:flex gap-2 items-center hidden">
            {navLinks.map((link) => (
              <Link
                href={link.href}
                key={link.href}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                {link.name}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {isPending ? null : session ? (
              <UserDropdown session={session} />
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonVariants({ variant: "secondary" })}
                >
                  Login
                </Link>
                <Link href="/login" className={buttonVariants()}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

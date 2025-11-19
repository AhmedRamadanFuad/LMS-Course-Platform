import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

import Link from "next/link";
import Image from "next/image";
import logo from "@/public/logo.png";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="relative flex min-h-svh flex-col justify-center items-center px-5 md:px-10">
      <Link
        href="/"
        className={`${buttonVariants({
          variant: "outline",
        })} absolute top-4 left-4`}
      >
        <ArrowLeft className="size-4" /> Back
      </Link>
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 self-center font-medium"
        >
          <Image src={logo} alt="logo" className="size-9 " />
          AhmedLMS.
        </Link>
        {children}
        <div className="text-balance text-center text-xs text-muted-foreground">
          By clicking continue, you agree to our
          <span className="hover:text-primary hover:underline">
            Terms of services
          </span>{" "}
          and{" "}
          <span className="hover:text-primary hover:underline">
            Privacy Policy
          </span>
          .
        </div>
      </div>
    </main>
  );
}

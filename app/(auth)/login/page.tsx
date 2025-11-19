import LoginForm from "./_components/LoginForm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { toast } from "sonner";

export default async function LoginPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  console.log(session?.user);
  // if (session) {
  //   return () => {
  //     toast.success("You are already signed in");
  //   };
  // }
  if (session) {
    return redirect("/");
  }
  return (
    <main>
      <LoginForm />
    </main>
  );
}

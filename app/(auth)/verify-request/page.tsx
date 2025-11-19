// "use client";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import {
//   InputOTP,
//   InputOTPGroup,
//   InputOTPSlot,
// } from "@/components/ui/input-otp";
// import { authClient } from "@/lib/auth-client";
// import { Loader } from "lucide-react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useState, useTransition } from "react";
// import { toast } from "sonner";

// export default function VerifyRequestPage() {
//   const [otp, setOtp] = useState("");
//   const [emailPending, startEmailTransition] = useTransition();
//   const params = useSearchParams();
//   const router = useRouter();
//   const email = params.get("email");
//   const isOtpCompleted = otp.length === 6;

//   function verifyOtp() {
//     if (!email) {
//       toast.error("Email is missing");
//       return;
//     }
//     startEmailTransition(async () => {
//       await authClient.signIn.emailOtp({
//         email: email,
//         otp: otp,
//         fetchOptions: {
//           onSuccess: () => {
//             toast.success("Email verified");
//             router.push("/");
//           },
//           onError: () => {
//             toast.success("Error verifying Email/OTP");
//           },
//         },
//       });
//     });
//   }

//   return (
//     <Card className="w-full mx-auto">
//       <CardHeader className="text-center">
//         <CardTitle className="text-xl">Please check your email</CardTitle>
//         <CardDescription>
//           We have sent a verifcation email code to your email address. please
//           open the email and paste the code below.
//         </CardDescription>
//       </CardHeader>
//       <CardContent className="space-y-6">
//         <div className="flex items-center flex-col gap-2">
//           <InputOTP
//             value={otp}
//             onChange={(value) => setOtp(value)}
//             maxLength={6}
//             className="gap-2"
//           >
//             <InputOTPGroup>
//               <InputOTPSlot index={0} />
//               <InputOTPSlot index={1} />
//               <InputOTPSlot index={2} />
//               <InputOTPSlot index={3} />
//               <InputOTPSlot index={4} />
//               <InputOTPSlot index={5} />
//             </InputOTPGroup>
//           </InputOTP>
//           <p className="text-sm text-muted-foreground">
//             Enter the 6-digit code sent to your email
//           </p>
//         </div>
//         <Button
//           disabled={emailPending || !isOtpCompleted}
//           onClick={verifyOtp}
//           className="w-full"
//         >
//           {emailPending ? (
//             <>
//               <Loader className="size-4 animate-spin" />
//               <span>verifying...</span>
//             </>
//           ) : (
//             <>
//               <span> Verify Account</span>
//             </>
//           )}
//         </Button>
//       </CardContent>
//     </Card>
//   );
// }
import { Suspense } from "react";
import VerifyRequestClient from "./_components/VerifyRequestClient";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyRequestClient />
    </Suspense>
  );
}

"use client";

import { Logo } from "../logo";
import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useUserContext } from "@/context/AuthenticatedContext";
import { getAuthRedirect, withAuthRedirect } from "@/lib/auth-redirect";
import Loading from "@/utils/Loading";
import { apiResponse } from "@/utils/apiResponse";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import React, { useEffect, useRef, useState } from "react";
import { translateUI } from "@/lib/i18n";

const VerifyEmailComp = () => {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email");
  const redirect = getAuthRedirect(params);
  const { fetchCurrentUser, loading } = useUserContext();
  const [otpValue, setOtpValue] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  // Tracks the last code we auto-submitted, so a wrong code doesn't retrigger
  // unless the user edits something.
  const lastAutoSubmittedRef = useRef<string>("");

  useEffect(() => {
    // If no email parameter, redirect to signup
    if (!email) {
      router.push(withAuthRedirect("/signup", redirect));
    }
  }, [email, router]);

  const handleVerifyEmail = async (code: string = otpValue) => {
    if (code.length !== 6) {
      toast.error(translateUI("Please enter a valid 6-digit verification code"));
      return;
    }

    setIsVerifying(true);
    try {
      const response = await apiResponse.post(`auth/verify-email`, {
        verificationCode: code,
      });

      if (response.status === 200) {
        toast.success(translateUI("Email verified successfully!"));

        // Fetch updated user data
        await fetchCurrentUser();

        // Redirect to onboarding after verification
        router.push(withAuthRedirect("/onboarding", redirect));
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        "An error occurred during verification";
      toast.error(errorMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleOtpChange = (value: string) => {
    setOtpValue(value);
    if (
      value.length === 6 &&
      !isVerifying &&
      lastAutoSubmittedRef.current !== value
    ) {
      lastAutoSubmittedRef.current = value;
      void handleVerifyEmail(value);
    }
  };

  const handleResendCode = async () => {
    if (!email) return;

    setIsResending(true);
    try {
      const response = await apiResponse.post(`auth/verify-email`, {
        email: email,
      });

      if (response.status === 200) {
        toast.success(translateUI("A new verification code has been sent to your email"));
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || "Failed to resend verification code";
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  if (!email) {
    return (
      <div className='flex min-h-[100vh] w-full items-center justify-center overflow-hidden bg-white dark:bg-black'>
        <Loading />
      </div>
    );
  }

  return (
    <div>
      <div className='flex min-h-[100vh] w-full flex-col items-center justify-center overflow-hidden bg-white dark:bg-black'>
        <Card className='mx-4 w-full max-w-md'>
          <CardHeader className='text-center'>
            <div className='flex items-center justify-center'>
              <Logo className='h-14 w-14' />
              <h1 className='text-foreground text-2xl font-semibold tracking-tight'>
                <LocalizedText text={"Genit"} />
              </h1>
            </div>
            <CardTitle className='text-2xl font-bold'>
              <LocalizedText text={"Verify Your Email"} />
            </CardTitle>
            <CardDescription>
              <LocalizedText
                text={"Enter the 6-digit verification code sent to"}
              />{" "}
              <strong>{email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='flex justify-center'>
              <InputOTP
                maxLength={6}
                value={otpValue}
                onChange={handleOtpChange}
                disabled={isVerifying}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <div className='space-y-3'>
              <Button
                onClick={() => handleVerifyEmail()}
                disabled={otpValue.length !== 6 || isVerifying}
                className='w-full'
              >
                {isVerifying ? <LocalizedText text={"Verifying..."} /> : <LocalizedText text={"Verify Email"} />}
              </Button>

              <Button
                variant='outline'
                onClick={handleResendCode}
                disabled={isResending}
                className='w-full'
              >
                {isResending ? <LocalizedText text={"Sending..."} /> : <LocalizedText text={"Resend Code"} />}
              </Button>
            </div>

            <div className='text-muted-foreground text-center text-sm'>
              <p>
                <LocalizedText
                  text={"Didn't receive the code? Check your spam folder or"}
                />
              </p>
              <button
                onClick={handleResendCode}
                disabled={isResending}
                className='text-primary hover:underline disabled:opacity-50'
              >
                <LocalizedText text={"request a new one"} />
              </button>
            </div>
          </CardContent>
        </Card>
        <div className='mt-5 w-full max-w-[26rem] space-y-3'>
          <p className='text-center text-xs leading-relaxed text-gray-600 dark:text-gray-400'>
            <LocalizedText
              text={"This site is protected by reCAPTCHA and our"}
            />{" "}
            <a
              href='#'
              className='text-TextLight1 dark:text-TextDark1 underline hover:no-underline'
            >
              <LocalizedText text={"Policy"} />
            </a>{" "}
            {/* &{" "}
                <a
                  href="#"
                  className="text-TextLight1 dark:text-TextDark1 underline hover:no-underline"
                >
                  Terms of Service
                </a> */}
          </p>
          <p className='text-center text-xs text-gray-600 dark:text-gray-400'>
            <LocalizedText text={"©2026 genit. A product of"} />{" "}
            <a
              className='font-medium text-gray-800 hover:text-blue-600 dark:text-white'
              href='#'
            >
              <LocalizedText text={"Klip Inc."} />
            </a>{" "}
            <LocalizedText text={"All rights reserved."} />
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailComp;

"use client";
import { hostHref } from "@/lib/domains";
import { useUserContext } from "@/context/AuthenticatedContext";
import { getAuthRedirect, withAuthRedirect } from "@/lib/auth-redirect";
import Loading from "@/utils/Loading";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

type AuthUser = ReturnType<typeof useUserContext>["user"];

/** Whether a signed-in user may see a protected page. */
function canEnter(
  user: AuthUser,
  skipOnboardingCheck: boolean,
  pathname: string
) {
  return Boolean(
    user &&
      user.emailVerified &&
      (skipOnboardingCheck ||
        user.onboarding?.onboardingCompleted ||
        user.onboarding?.onboardingSkipped ||
        pathname === "/onboarding")
  );
}

function withAuth(
  Component: React.ComponentType<any>,
  isAuthPage: boolean = false,
  skipOnboardingCheck: boolean = false
) {
  return function Hoc(props: any) {
    const { user, loading, setLoading } = useUserContext();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const redirect = getAuthRedirect(searchParams);
    // Skip the spinner when the user is already known to be allowed here, so
    // moving between protected pages (or the layout re-rendering) doesn't
    // flash a blank loading screen.
    const [isCheckingAuth, setIsCheckingAuth] = useState(
      () =>
        loading ||
        (isAuthPage
          ? Boolean(user?.emailVerified)
          : !canEnter(user, skipOnboardingCheck, pathname))
    );

    useEffect(() => {
      const handleAuthAndOnboarding = async () => {
        if (loading) {
          return; // Wait for auth to finish loading
        }

        if (isAuthPage) {
          // For auth pages (signin, signup, etc.): if user exists and is verified, redirect based on onboarding status
          if (user) {
            if (!user.emailVerified) {
              // Not verified - stay on auth page
              setIsCheckingAuth(false);
              return;
            } else if (
              !user.onboarding?.onboardingCompleted &&
              !user.onboarding?.onboardingSkipped
            ) {
              // Verified but not onboarded - redirect to onboarding
              router.push(withAuthRedirect("/onboarding", redirect));
              return;
            } else {
              // Verified and onboarded - redirect to inspire create
              router.push(hostHref(redirect));
              return;
            }
          }
          // No user - allow access to auth page
          setIsCheckingAuth(false);
        } else {
          // For protected pages: check authentication and onboarding
          if (!user) {
            // No user - redirect to signin
            router.push(hostHref("/signin"));
            return;
          }

          // User exists - check verification and onboarding
          if (!user.emailVerified) {
            // Not verified - redirect to verification
            router.push(
              hostHref(`/account/verify?email=${encodeURIComponent(user.email)}`)
            );
            return;
          }

          if (
            !skipOnboardingCheck &&
            !user.onboarding?.onboardingCompleted &&
            !user.onboarding?.onboardingSkipped
          ) {
            // Verified but not onboarded - redirect to onboarding
            // Exception: if already on onboarding page, allow access
            if (pathname !== "/onboarding") {
              router.push(hostHref("/onboarding"));
              return;
            }
          }

          // User is verified and (onboarded or skipOnboardingCheck is true) - allow access
          setIsCheckingAuth(false);
        }
      };

      handleAuthAndOnboarding();
    }, [
      loading,
      user,
      router,
      setLoading,
      isAuthPage,
      skipOnboardingCheck,
      pathname,
      redirect,
    ]);

    const spinner = (
        <div className='flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-black'>
          <Loading size={20} />
        </div>
    );

    // Only the very first load (no user yet) shows the spinner; a background
    // refresh of a signed-in user keeps the page mounted.
    if ((loading && !user) || isCheckingAuth) return spinner;

    if (isAuthPage) {
      // For auth pages: render if no user or user not verified
      if (!user || !user.emailVerified) {
        return <Component {...props} />;
      }
    } else {
      // For protected pages: render if user exists, is verified, and (onboarded or skipOnboardingCheck)
      if (canEnter(user, skipOnboardingCheck, pathname)) {
        return <Component {...props} />;
      }
    }

    // A redirect is on its way: keep the spinner up rather than a blank page.
    return spinner;
  };
}

export default withAuth;

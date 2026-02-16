import { Button } from "@/components/ui/button";
import React, { useCallback, useState } from "react";
import LoginForm from "../forms/login";
import { OTPForm } from "../forms/OTP";
import {
  LoginBodyType,
  MFAVerifyBodyType,
  MFAVerifyError,
  useLogin,
  useMFAVerify,
} from "@/queries";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";

type FormType = "login" | "otp";

const FormCard = () => {
  const router = useRouter();
  const [FormType, setFormType] = useState<FormType>("login");

  const onSuccess = (res: any) => {
    // MFA login
    if (res?.data?.challenge_name === "SOFTWARE_TOKEN_MFA") {
      setFormType("otp");
    }
    // Normal login
    else if (res.data?.auth_response?.AuthenticationResult?.AccessToken) {
      // Store tokens
      sessionStorage.setItem(
        "AccessToken",
        res?.data?.auth_response?.AuthenticationResult?.AccessToken,
      );
      sessionStorage.setItem(
        "IDToken",
        res?.data?.auth_response?.AuthenticationResult?.IdToken,
      );

      // Check for stored redirect path
      const redirectPath = sessionStorage.getItem('redirectPath');
      sessionStorage.removeItem('redirectPath'); // Clear stored path

      // Valid dashboard paths
      const validDashboardPaths = [
        "/webfraud/Dashboard/overall-summary",
        // "/webfraud/Dashboard/analysis-insights",
        // "/webfraud/Dashboard/traffic-insights",
        // "/webfraud/Dashboard/actionable-insights",
        // "/webfraud/Configuration/WhiteListing-IVT-Category",
        // "/webfraud/Configuration/Real-Time-Protection",
        // "/webfraud/Configuration/Call-Recommendation",
        // "/webfraud/Download-Ivt-Report/Campaign-wise",
        // "/webfraud/Download-Ivt-Report/LandingPage-wise",
        
      ];

      // If redirectPath exists and is a valid dashboard path, use it
      // Otherwise default to overall-summary
      const targetPath = redirectPath && validDashboardPaths.includes(redirectPath)
        ? redirectPath
        : "/webfraud/Dashboard/overall-summary";

      router.push(targetPath);
    }
  };

  const loginFn = useLogin(console.debug, onSuccess);

  const onMFAVerifySuccess = (d: any) => {
    const AccessToken =
      d?.data?.auth_response?.AuthenticationResult?.AccessToken;
    if (AccessToken) {
      router.push("/webfraud/Dashboard/overall-summary");
      sessionStorage.setItem("AccessToken", AccessToken);
      sessionStorage.setItem(
        "IDToken",
        d?.data?.auth_response?.AuthenticationResult?.IdToken,
      );
      sessionStorage.removeItem("username");
    }
  };

  const onMFAVerifyError = (e: MFAVerifyError) => {
    toast({ title: e.message, variant: "destructive" });
  };

  const MFAVerify = useMFAVerify(onMFAVerifyError, onMFAVerifySuccess);

  const handleSubmit = useCallback((body: LoginBodyType) => {
    sessionStorage.setItem("username", body.username);
    if (!loginFn.isLoading) loginFn.mutate({ body });
  }, []);

  const handleOTPSubmit = (otp: string) => {
    const body: MFAVerifyBodyType = {
      challenge_name: loginFn.data?.data.challenge_name,
      user_code: otp,
      session_token: loginFn.data?.data.session_token,
      username: sessionStorage.getItem("username") ?? "",
    };
    if (!MFAVerify.isLoading) MFAVerify.mutate({ body });
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 px-0 py-0 md:w-5/12">
      <div className="z-10 w-full max-w-md space-y-6 rounded-lg bg-white p-8 shadow-lg">
        {FormType === "login" && (
          <LoginFormCard
            buttonText={loginFn.isLoading ? "Logging in..." : "Login"}
            onSubmit={handleSubmit}
            errorMessage={loginFn.error?.message ?? ""}
          />
        )}
        {FormType === "otp" && (
          <OTPForm
            title="MFA Verification"
            description="Enter MFA code"
            buttonText="Verify"
            onSubmit={handleOTPSubmit}
          />
        )}
      </div>
    </div>
  );
};

export default FormCard;

const LoginFormCard: React.FC<{
  buttonText: string;
  errorMessage: string | null;
  onSubmit: (data: LoginBodyType) => void;
}> = ({ onSubmit, errorMessage, buttonText }) => {
  return (
    <>
      <LoginForm
        beforeForm={<h2 className="text-center text-header">Login</h2>}
        buttonText={buttonText}
        onSubmit={onSubmit}
        errorMessage={errorMessage}
        afterForm={
          <div className="mt-4 flex flex-col items-center space-y-2 text-sm">
            <Link href="/forgot-password">
              <Button variant="link" size="sm" className="m-0 h-fit p-0">
                Forgot Password
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <span>Don&apos;t have an account?</span>
              <Link href="/sign-up" replace>
                <Button variant="link" size="sm" className="m-0 h-fit p-0">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        }
      />
    </>
  );
};
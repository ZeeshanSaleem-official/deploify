"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ThemeButton from "./ThemeButton";
import InputPassword from "./InputPassowrd";
import SocialLoginForm from "./SocialLoginForm";

import { FiLogIn } from "react-icons/fi";
import { MdOutlineEmail } from "react-icons/md";
import { IoArrowBackOutline, IoMailOutline } from "react-icons/io5";

import { loginSchema, type ILogin } from "@/zod/login.zod";
import { useAuthStore } from "@/zustand/auth.store";
import axios from "@/lib/axios";
import { toast } from "sonner";
import { AxiosError } from "axios";

export default function LoginForm() {

   const {
      register, handleSubmit, trigger, reset,
      formState: { errors, isSubmitting },
   } = useForm<ILogin>({
      resolver: zodResolver(loginSchema),
      mode: "onTouched",
   });

   const router = useRouter();
   const searchParams = useSearchParams();
   const { persistAuth } = useAuthStore();

   const [continueWithEmail, setContinueWithEmail] = useState(false);

   const handleContinueWithEmail = useCallback(async () => {
      const isEmailValid = await trigger("email");
      if (isEmailValid) setContinueWithEmail(true);
   }, [trigger]);

   const handleGoBack = useCallback(() => {
      setContinueWithEmail(false);
   }, []);

   const onSubmit = useCallback(async (data: ILogin) => {
      try {
         const res = await axios.post("/auth/login", data);

         const { accessToken, user } = res?.data?.data ?? {};
         persistAuth(user, accessToken);

         toast.success(res?.data?.message || "Welcome back!");
         reset();

         const redirectTo = searchParams.get("redirect") || "/dashboard";
         router.push(redirectTo);
      }
      catch (error: unknown) {
         const message =
            error instanceof AxiosError
               ? error.response?.data?.error
               : undefined;
         toast.error(message || "Network Error! Please try again.");
      }
      finally { setContinueWithEmail(false); }
   }, [reset, router, persistAuth]);

   const hasEmailError = useMemo(() => !!errors.email, [errors.email]);

   return (
      <>
         {continueWithEmail ? (
            <form
               id="login-form"
               onSubmit={handleSubmit(onSubmit)}
               noValidate
               autoComplete="on"
               className="theme-animation space-y-5 relative pt-10"
               aria-label="Login form"
            >
               {/* Back button */}
               <button
                  id="login-back-btn"
                  type="button"
                  onClick={handleGoBack}
                  className="absolute -top-1 -left-2 cursor-pointer hover:bg-white/10 transition rounded-full p-2"
                  aria-label="Go back to email step"
               >
                  <IoArrowBackOutline size={18} />
               </button>

               {/* Password */}
               <InputPassword
                  label="Password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  aria-required="true"
                  aria-invalid={!!errors.password}
                  {...register("password")}
               />

               {/* Submit */}
               <ThemeButton
                  type="submit"
                  label="Login"
                  icon={<FiLogIn size={20} />}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  ariaLabel="Submit login form"
               />

            </form>
         ) : (
            <div className="theme-animation space-y-5 pt-5">

               {/* Email Step */}
               <div>
                  <label
                     htmlFor="login-email"
                     className="text-sm text-gray-300 font-semibold flex items-center gap-1.5"
                  >
                     <IoMailOutline size={16} aria-hidden="true" />
                     <span>
                        Email <span className="text-red-500" aria-hidden="true">*</span>
                     </span>
                  </label>

                  <input
                     id="login-email"
                     type="email"
                     autoComplete="email"
                     placeholder="Enter your email"
                     className={`input-primary ${errors.email ? "input-error" : ""}`}
                     aria-required="true"
                     aria-invalid={hasEmailError}
                     aria-describedby={errors.email ? "login-email-error" : undefined}
                     {...register("email")}
                  />

                  {errors.email && (
                     <p
                        id="login-email-error"
                        className="text-red-500 text-xs mt-2"
                        role="alert"
                        aria-live="polite"
                     >
                        * {errors.email.message}
                     </p>
                  )}
               </div>

               {/* Continue with email */}
               <button
                  id="login-continue-email-btn"
                  onClick={handleContinueWithEmail}
                  type="button"
                  disabled={hasEmailError}
                  className="btn-primary"
                  aria-label="Continue login with email"
               >
                  <MdOutlineEmail size={22} aria-hidden="true" />
                  Continue with email
               </button>

               {/* Divider */}
               <div className="flex items-center gap-3" role="separator" aria-orientation="horizontal">
                  <span className="flex-1 h-px bg-gray-700" />
                  <span className="text-xs text-gray-400">or</span>
                  <span className="flex-1 h-px bg-gray-700" />
               </div>

               {/* Social Login */}
               <SocialLoginForm />

            </div>
         )}
      </>
   );
}
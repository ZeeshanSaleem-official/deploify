"use client";

import { useState, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ThemeButton from "./ThemeButton";
import InputPassword from "./InputPassowrd";
import SocialLoginForm from "./SocialLoginForm";

import { LuUserRound } from "react-icons/lu";
import { MdOutlineEmail } from "react-icons/md";
import { IoArrowBackOutline, IoMailOutline, IoPersonOutline } from "react-icons/io5";

import { registerSchema, type IRegister } from "@/zod/register.zod";
import axios from "@/lib/axios";
import { toast } from "sonner";
import { AxiosError } from "axios";

export default function RegisterForm() {

   const {
      register, handleSubmit, trigger, reset,
      formState: { errors, isSubmitting },
   } = useForm<IRegister>({
      resolver: zodResolver(registerSchema),
      mode: "onTouched",
   });


   const [continueWithEmail, setContinueWithEmail] = useState(false);
   const [isRegistered, setIsRegistered] = useState(false);

   const handleContinueWithEmail = useCallback(async () => {
      const isEmailValid = await trigger("email");
      if (isEmailValid) setContinueWithEmail(true);
   }, [trigger]);

   const handleGoBack = useCallback(() => {
      setContinueWithEmail(false);
   }, []);

   const onSubmit = useCallback(async (data: IRegister) => {
      try {
         await axios.post("/auth/register", data);
         reset();
         setIsRegistered(true);
      }
      catch (error: unknown) {
         const message =
            error instanceof AxiosError
               ? error.response?.data?.error
               : undefined;
         toast.error(message || "Network Error! Please try again.");
      }
   }, [reset]);

   const hasEmailError = useMemo(() => !!errors.email, [errors.email]);

   return (
      <>
         {isRegistered ? (
            <div className="theme-animation flex flex-col items-center justify-center text-center space-y-4 pt-10 pb-5">
               <div className="bg-green-500/10 p-4 rounded-full border border-green-500/20">
                  <MdOutlineEmail className="text-green-500" size={48} />
               </div>
               <h3 className="text-xl font-bold text-gray-200">Registration Successful!</h3>
               <p className="text-sm text-gray-400">
                  Please verify your email address to complete your registration. We&apos;ve sent a verification link to your email.
               </p>
            </div>
         ) : continueWithEmail ? (
            <form
               id="register-form"
               onSubmit={handleSubmit(onSubmit)}
               noValidate
               autoComplete="on"
               className="theme-animation space-y-5 relative pt-10"
               aria-label="Registration form"
            >
               {/* Back button */}
               <button
                  id="register-back-btn"
                  type="button"
                  onClick={handleGoBack}
                  className="absolute -top-1 -left-2 cursor-pointer hover:bg-white/10 transition rounded-full p-2"
                  aria-label="Go back to email step"
               >
                  <IoArrowBackOutline size={18} />
               </button>

               {/* Full Name */}
               <div>
                  <label
                     htmlFor="fullName"
                     className="text-sm text-gray-300 flex items-center gap-1.5"
                  >
                     <IoPersonOutline size={16} aria-hidden="true" />
                     <span>
                        Full Name <span className="text-red-500" aria-hidden="true">*</span>
                     </span>
                  </label>

                  <input
                     id="fullName"
                     type="text"
                     autoComplete="name"
                     placeholder="Enter your Full Name"
                     className={`input-primary ${errors.fullName ? "input-error" : ""}`}
                     aria-required="true"
                     aria-invalid={!!errors.fullName}
                     aria-describedby={errors.fullName ? "fullName-error" : undefined}
                     {...register("fullName")}
                  />

                  {errors.fullName && (
                     <p
                        id="fullName-error"
                        className="text-red-500 text-xs mt-2"
                        role="alert"
                        aria-live="polite"
                     >
                        * {errors.fullName.message}
                     </p>
                  )}
               </div>

               {/* Password */}
               <InputPassword
                  label="Password"
                  placeholder="Choose a strong password"
                  autoComplete="new-password"
                  error={errors.password?.message}
                  aria-required="true"
                  aria-invalid={!!errors.password}
                  {...register("password")}
               />

               {/* Confirm Password */}
               <InputPassword
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  aria-required="true"
                  aria-invalid={!!errors.confirmPassword}
                  {...register("confirmPassword")}
               />

               {/* Submit */}
               <ThemeButton
                  type="submit"
                  label="Create account"
                  icon={<LuUserRound size={22} />}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  ariaLabel="Submit registration form"
               />

            </form>
         ) : (
            <div className="theme-animation space-y-5 pt-5">

               {/* Email Step */}
               <div>
                  <label
                     htmlFor="email"
                     className="text-sm text-gray-300 font-semibold flex items-center gap-1.5"
                  >
                     <IoMailOutline size={16} aria-hidden="true" />
                     <span>
                        Email <span className="text-red-500" aria-hidden="true">*</span>
                     </span>
                  </label>

                  <input
                     id="email"
                     type="email"
                     autoComplete="email"
                     placeholder="Enter your email"
                     className={`input-primary ${errors.email ? "input-error" : ""}`}
                     aria-required="true"
                     aria-invalid={hasEmailError}
                     aria-describedby={errors.email ? "email-error" : undefined}
                     {...register("email")}
                  />

                  {errors.email && (
                     <p
                        id="email-error"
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
                  id="register-continue-email-btn"
                  onClick={handleContinueWithEmail}
                  type="button"
                  disabled={hasEmailError}
                  className="btn-primary"
                  aria-label="Continue registration with email"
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
"use client";

import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AxiosError } from "axios";

import axios from "@/lib/axios";
import { requestPassResetSchema, type IRequestPassReset } from "@/zod/requestPassReset.zod";

import ThemeButton from "./ThemeButton";
import { IoMailOutline } from "react-icons/io5";
import { RiSendPlaneLine } from "react-icons/ri";

export default function RequestPasswordResetForm() {

   const {
      register, handleSubmit, reset,
      formState: { errors, isSubmitting },
   } = useForm<IRequestPassReset>({
      resolver: zodResolver(requestPassResetSchema),
      mode: "onTouched",
   });

   const onSubmit = useCallback(async (data: IRequestPassReset) => {
      try {
         const res = await axios.post("/auth/request-password-reset", data);
         toast.success(res?.data?.message || "Password reset link sent to your email!");
         reset();
      } catch (error: unknown) {
         const message = error instanceof AxiosError
            ? error.response?.data?.error
            : undefined;
         toast.error(message || "Network Failure! Please try again.");
      }
   }, [reset]);

   return (
      <form
         id="request-password-reset-form"
         onSubmit={handleSubmit(onSubmit)}
         noValidate
         autoComplete="on"
         className="theme-animation space-y-7 pt-6"
         aria-label="Request password reset form"
      >
         {/* Email Field */}
         <div>
            <label
               htmlFor="request-email"
               className="text-sm text-gray-300 font-semibold flex items-center gap-1.5"
            >
               <IoMailOutline size={16} aria-hidden="true" />
               <span>
                  Email <span className="text-red-500" aria-hidden="true">*</span>
               </span>
            </label>

            <input
               id="request-email"
               type="email"
               autoComplete="email"
               placeholder="Enter your email address"
               className={`input-primary mt-1 ${errors.email ? "input-error" : ""}`}
               aria-required="true"
               aria-invalid={!!errors.email}
               aria-describedby={errors.email ? "request-email-error" : undefined}
               {...register("email")}
            />

            {errors.email && (
               <p
                  id="request-email-error"
                  className="text-red-500 text-xs mt-2"
                  role="alert"
                  aria-live="polite"
               >
                  * {errors.email.message}
               </p>
            )}
         </div>

         {/* Submit Button */}
         <ThemeButton
            type="submit"
            label="Send Reset Link"
            icon={<RiSendPlaneLine size={20} />}
            loading={isSubmitting}
            disabled={isSubmitting}
            ariaLabel="Submit request password reset form"
         />
      </form>
   );
}

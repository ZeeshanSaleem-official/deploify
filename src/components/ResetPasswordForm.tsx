"use client";

import { useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AxiosError } from "axios";

import axios from "@/lib/axios";
import { resetPasswordSchema, type IResetPassword } from "@/zod/resetPassword.zod";

import ThemeButton from "./ThemeButton";
import InputPassword from "./InputPassowrd";
import { IoKeyOutline } from "react-icons/io5";

export default function ResetPasswordForm() {

   const router = useRouter();
   const searchParams = useSearchParams();
   const token = searchParams.get("token");

   const {
      register, handleSubmit, setValue,
      formState: { errors, isSubmitting },
   } = useForm<IResetPassword>({
      resolver: zodResolver(resetPasswordSchema),
      mode: "onTouched",
   });

   // Sync token from URL to form state
   useEffect(() => {
      if (!token) {
         router.push("/");
         return;
      }
      setValue("token", token);
   }, [token, setValue, router]);

   const onSubmit = useCallback(async (data: IResetPassword) => {
      try {
         const res = await axios.post("/auth/reset-password", data);
         toast.success(res?.data?.message || "Password reset successfully!");
         router.push("/login");
      } catch (error: unknown) {
         const message = error instanceof AxiosError
            ? error.response?.data?.error
            : undefined;
         toast.error(message || "Network Failure! Please try again.");
      }
   }, [router]);


   return (
      <form
         id="reset-password-form"
         onSubmit={handleSubmit(onSubmit)}
         noValidate
         autoComplete="off"
         className="theme-animation space-y-7 pt-6"
         aria-label="Reset password form"
      >
         {/* New Password */}
         <InputPassword
            required={true}
            label="New Password"
            placeholder="Enter your new password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            aria-required="true"
            aria-invalid={!!errors.newPassword}
            {...register("newPassword")}
         />

         {/* Confirm New Password */}
         <InputPassword
            required={true}
            label="Confirm New Password"
            placeholder="Confirm your new password"
            autoComplete="new-password"
            error={errors.confirmNewPassword?.message}
            aria-required="true"
            aria-invalid={!!errors.confirmNewPassword}
            {...register("confirmNewPassword")}
         />

         {/* Hidden token field */}
         <input type="hidden" {...register("token")} />

         {/* Submit Button */}
         <ThemeButton
            type="submit"
            label="Reset Password"
            icon={<IoKeyOutline size={20} />}
            loading={isSubmitting}
            disabled={isSubmitting}
            ariaLabel="Submit reset password form"
         />
      </form>
   );
}
"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import axios from "@/lib/axios";
import { AxiosError } from "axios";

import { MdOutlineMarkEmailRead } from "react-icons/md";

import ThemeButton from "./ThemeButton";
import { toast } from "sonner";


export default function VerifyEmailForm() {

   const router = useRouter();
   const searchParams = useSearchParams();
   const token = searchParams.get("token");

   const [isVerifying, setIsVerifying] = useState(false);

   const handleVerify = useCallback(async (e: React.FormEvent) => {
      e.preventDefault();

      setIsVerifying(true);
      try {
         const res = await axios.post("/auth/verify-email", { token });
         toast.success(res?.data?.message || "Email verified successfully");
         // router.push("/login");
      }
      catch (error: unknown) {
         const errMessage =
            error instanceof AxiosError
               ? error.response?.data?.error
               : undefined;
         toast.error(errMessage || "Network Error! Please try again.");
      }
      finally { setIsVerifying(false); }
   }, [token]);

   useEffect(() => {
      if (!token) { return router.push("/"); }
   }, [token]);


   return (
      <form onSubmit={handleVerify}
         aria-live="polite" className="mt-14 my-10 mx-5"
      >

         <ThemeButton
            type="submit"
            label="Verify Email"
            icon={<MdOutlineMarkEmailRead size={22} />}
            loading={isVerifying}
            disabled={isVerifying}
            ariaLabel="Verify your email address"
         />

      </form>
   );
}

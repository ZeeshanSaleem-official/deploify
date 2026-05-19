"use client";

import { useState, forwardRef, useCallback } from "react";
import { FaRegEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";
import { IoKeyOutline } from "react-icons/io5";

interface InputPasswordProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
   label: string;
   error?: string;
}

const InputPassword = forwardRef<HTMLInputElement, InputPasswordProps>(({
   name,
   label,
   error,
   className,
   placeholder,
   required = false,
   ...props
}, ref) => {

   const [showPassword, setShowPassword] = useState<boolean>(false);

   const handleShowPassword = useCallback(() => {
      setShowPassword(prev => !prev);
   }, []);

   return (
      <div>

         <label htmlFor={name}
            className="text-sm text-gray-400 flex items-center gap-2">

            <IoKeyOutline size={16} />

            <span>
               {label} {` `}
               {required && (
                  <span className="text-red-500">*</span>
               )}
            </span>

         </label>

         <div className="relative">

            <input id={name}
               name={name}
               ref={ref}
               type={showPassword ? "text" : "password"}
               required={required}
               placeholder={placeholder}
               className={`input-primary ${error ? "input-error" : ""} ${className}`}
               {...props}
            />

            {showPassword ? (
               <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  onClick={handleShowPassword}>
                  <FaRegEyeSlash size={16} />
               </button>
            ) : (
               <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  onClick={handleShowPassword}>
                  <FaRegEye size={16} />
               </button>
            )}

         </div>

         {error && (
            <p className="text-red-500 text-xs mt-2">
               * {error}
            </p>
         )}
      </div>
   );
});

InputPassword.displayName = "InputPassword";

export default InputPassword;
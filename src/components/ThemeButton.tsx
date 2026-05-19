import { RiLoader2Fill } from "react-icons/ri";

interface IThemeButton {
   type: "submit" | "button" | "reset";
   label?: string;
   loading?: boolean;
   className?: string;
   ariaLabel?: string;
   disabled?: boolean;
   loadingLabel?: string;
   icon?: React.ReactNode;
   onClick?: () => void | undefined;
}

export default function ThemeButton({
   type = "button",
   onClick,
   icon,
   label,
   ariaLabel,
   className,
   loading = false,
   disabled = false,
   loadingLabel = "Loading...",
}: IThemeButton) {
   return (
      <button type={type}
         className={`btn-primary ${className}`}
         disabled={disabled || loading}
         aria-label={ariaLabel}
         onClick={onClick ? onClick : undefined}
      >
         {loading ?
            (
               <>
                  <RiLoader2Fill size={20} className="animate-spin" />
                  {loadingLabel}
               </>
            ) : (
               <>
                  {icon && icon}
                  {label && label}
               </>
            )}
      </button>
   )
}
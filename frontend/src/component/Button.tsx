import  type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    isLoading?: boolean;
}

const Button = ({ children, isLoading = false, ...props }: ButtonProps) => {
    const buttonClasses = `w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3
bg-gradient-to-br from-blue-600 to-fuchsia-600 text-white font-semibold tracking-tight
shadow-lg shadow-blue-500/20 transition-all duration-300
hover:from-blue-500 hover:to-fuchsia-500 hover:shadow-xl hover:shadow-blue-500/30
focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500
disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-lg disabled:hover:from-blue-600 disabled:hover:to-fuchsia-600`;

    return (
        <button
            className={buttonClasses}
            disabled={isLoading || props.disabled}
            aria-busy={isLoading}
            {...props}
        >
            {isLoading && <Loader className="h-4 w-4 animate-spin" />}
            {children}
        </button>
    );
};

export default Button;

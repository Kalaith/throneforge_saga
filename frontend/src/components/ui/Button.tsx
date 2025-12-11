import React from 'react';
import { cn } from '../../utils/cn';
import { type VariantProps, cva } from 'class-variance-authority';

const buttonVariants = cva(
    "inline-flex items-center justify-center rounded text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
    {
        variants: {
            variant: {
                primary: "bg-amber-600 hover:bg-amber-500 text-slate-950 shadow-lg transform hover:scale-105 active:scale-95 ring-offset-slate-950 focus:ring-amber-500",
                secondary: "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow ring-offset-slate-950 focus:ring-slate-500",
                danger: "bg-red-600 hover:bg-red-500 text-white shadow ring-offset-slate-950 focus:ring-red-500",
                ghost: "bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white",
                outline: "bg-transparent border border-slate-600 text-slate-300 hover:border-slate-400 hover:text-white"
            },
            size: {
                sm: "h-8 px-3 text-xs",
                md: "h-10 px-4 py-2",
                lg: "h-12 px-6 text-lg",
                icon: "h-10 w-10"
            }
        },
        defaultVariants: {
            variant: "primary",
            size: "md"
        }
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
        return (
            <button
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading ? (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : null}
                {children}
            </button>
        );
    }
);
Button.displayName = "Button";

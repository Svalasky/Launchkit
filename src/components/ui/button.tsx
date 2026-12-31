import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet";
  size?: "default" | "small";
};

export function Button({ variant = "secondary", size = "default", className = "", ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center gap-2 border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const variants = {
    primary: "border-[var(--lk-text)] bg-[var(--lk-text)] text-white hover:bg-[#30302e]",
    secondary: "border-[var(--lk-border)] bg-[var(--lk-surface)] text-[var(--lk-text)] hover:bg-[var(--lk-app-bg)]",
    quiet: "border-transparent bg-transparent text-[var(--lk-muted)] hover:bg-[var(--lk-app-bg)] hover:text-[var(--lk-text)]",
  };
  const sizes = {
    default: "min-h-10 rounded-md px-4 text-[13px]",
    small: "min-h-8 rounded px-3 text-xs",
  };

  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

import type { ButtonHTMLAttributes } from "react";

export default function Button({
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      {...props}
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 py-3 font-medium text-bg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    />
  );
}
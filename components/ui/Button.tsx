import type { ButtonHTMLAttributes } from "react";

export default function Button({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded-full bg-accent px-6 py-3 font-medium text-bg transition disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    />
  );
}
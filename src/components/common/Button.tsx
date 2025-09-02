"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  href?: string;
  children: ReactNode;
}

export default function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  href,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    "rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants: Record<string, string> = {
    primary: `
      text-white 
      focus:ring-2 
      focus:ring-offset-2 
      hover:opacity-90
    `,
    secondary: `
      bg-gray-200 text-gray-900 
      hover:bg-gray-300 
      focus:ring-2 focus:ring-gray-500
    `,
    danger: `
      bg-red-600 text-white 
      hover:bg-red-700 
      focus:ring-2 focus:ring-red-500
    `,
    outline: `
      border border-gray-300 text-gray-700 bg-white 
      hover:bg-gray-50 
      focus:ring-2 focus:ring-gray-400
    `,
  };

  // Custom inline styles for variants using your hex palette
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: "#2563eb", // primary-600
    },
    secondary: {},
    danger: {},
    outline: {},
  };

  const hoverStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: "#1d4ed8", // primary-700
    },
  };

  const focusRing: Record<string, string> = {
    primary: "focus:ring-[#3b82f6]", // primary-500
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2",
    lg: "px-6 py-3 text-lg",
  };

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${focusRing[variant] ?? ""} ${className}`;

  // If it's a link
  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        style={variantStyles[variant]}
        onMouseEnter={(e) => {
          if (hoverStyles[variant]) {
            (e.currentTarget as HTMLElement).style.backgroundColor =
              hoverStyles[variant].backgroundColor!;
          }
        }}
        onMouseLeave={(e) => {
          if (variantStyles[variant]) {
            (e.currentTarget as HTMLElement).style.backgroundColor =
              variantStyles[variant].backgroundColor!;
          }
        }}
      >
        {isLoading ? "Loading..." : children}
      </Link>
    );
  }

  // Otherwise it's a button
  return (
    <button
      className={classes}
      style={variantStyles[variant]}
      onMouseEnter={(e) => {
        if (hoverStyles[variant]) {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            hoverStyles[variant].backgroundColor!;
        }
      }}
      onMouseLeave={(e) => {
        if (variantStyles[variant]) {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            variantStyles[variant].backgroundColor!;
        }
      }}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? "Loading..." : children}
    </button>
  );
}

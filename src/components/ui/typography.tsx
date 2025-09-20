import { cn } from "@/lib/cn";
import { HTMLAttributes } from "react";

interface TypographyProps extends HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

const Typography = {
  h1: ({ className, children, ...props }: TypographyProps) => (
    <h1 className={cn("h1-style text-white", className)} {...props}>
      {children}
    </h1>
  ),
  h2: ({ className, children, ...props }: TypographyProps) => (
    <h2 className={cn("h2-style text-black", className)} {...props}>
      {children}
    </h2>
  ),
  h3: ({ className, children, ...props }: TypographyProps) => (
    <h3 className={cn("h3-style text-black", className)} {...props}>
      {children}
    </h3>
  ),
  h4: ({ className, children, ...props }: TypographyProps) => (
    <h4 className={cn("h4-style text-black", className)} {...props}>
      {children}
    </h4>
  ),
  p: ({ className, children, ...props }: TypographyProps) => (
    <p
      className={cn("leading-7 [&:not(:first-child)]:mt-6", className)}
      {...props}
    >
      {children}
    </p>
  ),
};

export { Typography };

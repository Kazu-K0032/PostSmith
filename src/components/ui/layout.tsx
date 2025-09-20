import { cn } from "@/lib/cn";
import { HTMLAttributes } from "react";

interface LayoutProps extends HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

const Layout = {
  header: ({ className, children, ...props }: LayoutProps) => (
    <header
      className={cn("bg-blue-400 flex items-center pl-8 h-12", className)}
      {...props}
    >
      {children}
    </header>
  ),
  main: ({ className, children, ...props }: LayoutProps) => (
    <main
      className={cn(
        "flex flex-col items-center px-20 py-10 size-full gap-4",
        className,
      )}
      {...props}
    >
      {children}
    </main>
  ),
  footer: ({ className, children, ...props }: LayoutProps) => (
    <footer
      className={cn(
        "h-10 bg-blue-400 flex items-center justify-center",
        className,
      )}
      {...props}
    >
      {children}
    </footer>
  ),
  section: ({ className, children, ...props }: LayoutProps) => (
    <section className={cn("w-full py-8", className)} {...props}>
      {children}
    </section>
  ),
};

export { Layout };

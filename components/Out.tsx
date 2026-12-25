/** A link to another site. It opens in a new tab, and says so to screen readers. */
export const Out = ({ children, ...props }: React.ComponentProps<"a">) => (
  <a target="_blank" rel="noopener" {...props}>
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

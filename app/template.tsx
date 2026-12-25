import { ViewTransition } from "react";

/** Next makes this again for every page, except between the home page and the projects, where the scene stays and moves. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}

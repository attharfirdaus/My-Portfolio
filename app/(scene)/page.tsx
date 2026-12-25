import type { Metadata } from "next";
import { Home } from "@/components/Home";
import { share } from "@/lib/meta";

export const metadata: Metadata = share("home");

export default function Page() {
  return <Home />;
}

import { Experience } from "@/components/Experience";
import { share } from "@/lib/meta";

export const metadata = share(
  "experience",
  "Experience",
  "Freelance work for Sayang, an internship at Dibimbing.id, teaching, education and organizations since 2021.",
);

export default function Page() {
  return <Experience />;
}

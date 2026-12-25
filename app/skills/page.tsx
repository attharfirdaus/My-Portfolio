import { Skills } from "@/components/Skills";
import { share } from "@/lib/meta";

export const metadata = share("skills", "Skills", "My skills with their levels, and the projects where I used them.");

export default function Page() {
  return <Skills />;
}

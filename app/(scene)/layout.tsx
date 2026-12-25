import { Stage } from "@/components/Stage";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <Stage />
      {children}
    </div>
  );
}

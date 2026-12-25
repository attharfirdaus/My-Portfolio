import Link from "next/link";
import { Rope } from "@/components/Rope";
import { projects } from "@/content/projects";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="relative overflow-x-clip px-5 pt-24 pb-16 sm:px-10 lg:px-14 lg:pt-32">
      <h1 className="font-narrow text-56 font-bold lg:text-72">Page not found</h1>
      <p className="mt-3 max-w-110 text-18">Nothing is connected to this address. These are the projects that are.</p>
      <div className="relative mt-10 -ml-5 h-12 w-3/4 max-w-150 sm:-ml-10 lg:-ml-14">
        <Rope frame={[600, 48]} paths={[[[-10, 30], [120, 22], [260, 36], [400, 20], [520, 26], [580, 12]]]} />
      </div>
      <ul className="mt-6 grid max-w-200 gap-x-10 sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.slug} className="stitched">
            <Link href={`/projects/${p.slug}/`} className="group block py-4">
              <span className="pick font-narrow text-32 font-bold">
                {p.name}
              </span>
              <span className="block text-muted">{p.kind}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/overview/" className="button outline-line mt-6">
        See everything on one page
      </Link>
    </main>
  );
}

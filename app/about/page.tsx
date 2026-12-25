import { Out } from "@/components/Out";
import { Portrait } from "@/components/Photo";
import { Rope } from "@/components/Rope";
import { about, EMAIL, INSTAGRAM, LINKEDIN, NAME, PHONE } from "@/content/cv";
import { share } from "@/lib/meta";

export const metadata = share("about", "About", about[0]);

const name = (url: string) => url.split("/").pop();
const contacts = [
  ["Email", EMAIL, `mailto:${EMAIL}`],
  ["Phone", PHONE, `tel:${PHONE.replace(/\s/g, "").replace(/^0/, "+62")}`],
  ["LinkedIn", name(LINKEDIN), `https://www.${LINKEDIN}/`],
  ["Instagram", name(INSTAGRAM), `https://www.${INSTAGRAM}/`],
] as const;

export default function Page() {
  const [lead, ...rest] = about;
  return (
    <main className="overflow-hidden px-5 pt-26 pb-14 sm:px-10 sm:pt-30 lg:px-14 lg:pt-33">
      <div className="relative mx-auto grid max-w-310 gap-x-8 border border-line bg-paper px-3 pt-13 pb-3 md:grid-cols-[300px_1fr] md:p-6 md:pt-14 lg:grid-cols-[484fr_620fr] lg:gap-x-12 lg:px-7 lg:pb-7">
        {/* The thread crosses the whole window and holds the card by two eyelets, near a quarter of its width. */}
        <div className="absolute -top-9 left-1/2 h-15 w-screen -translate-x-1/2">
          <Rope className="lg:[--rope:10px]" frame={[1440, 60]} paths={[[[-14, 2], [160, 20], [370, 29], [720, 34], [1070, 29], [1280, 19], [1454, 0]]]} />
        </div>
        {["left-[22%]", "left-[78%]"].map((at) => (
          <div key={at} className={`absolute top-0 ${at}`}>
            <span className="eyelet absolute top-4 -left-3 size-6" />
            <div className="absolute -top-2 -left-5 h-9 w-10">
              <Rope
                className="[--rope:5px] lg:[--rope:6px]"
                frame={[40, 36]}
                paths={[-1, 1].map((s) => [[20 + 3 * s, 0], [20 + 11 * s, 17], [20 + 2 * s, 34]])}
              />
            </div>
          </div>
        ))}

        <Portrait className="xl:row-span-2" />

        <div className="px-2 pt-6 md:p-0 lg:pt-1">
          <h1 className="font-narrow text-40 font-bold text-balance lg:text-56 xl:text-[4rem]/15.5">{NAME}</h1>
          <p className="mt-4 text-18 lg:mt-5 xl:text-20">{lead}</p>
          {rest.map((p) => (
            <p key={p} className="mt-3 text-muted lg:mt-4 lg:text-18">
              {p}
            </p>
          ))}
        </div>

        <ul
          aria-label="Contact"
          className="grid px-2 pt-6 pb-2 md:col-span-2 md:grid-cols-subgrid md:px-0 md:pb-0 xl:col-span-1 xl:col-start-2 xl:grid-cols-2 xl:gap-x-6 xl:self-end"
        >
          {contacts.map(([label, value, href]) => {
            const link = { href, className: "group block py-3" };
            const text = (
              <>
                <span className="block text-muted">{label}</span>
                <span className="pick font-narrow text-28 font-bold">{value}</span>
              </>
            );
            return (
              <li key={label} className="stitched">
                {href.startsWith("https") ? <Out {...link}>{text}</Out> : <a {...link}>{text}</a>}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}

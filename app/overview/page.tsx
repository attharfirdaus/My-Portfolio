import type { CSSProperties, ReactNode } from "react";
import { DownloadCV } from "@/components/Header";
import { Motion } from "@/components/overview/Motion";
import { Projects } from "@/components/overview/Projects";
import { Skills } from "@/components/overview/Skills";
import { Photo } from "@/components/Photo";
import { Photos } from "@/components/Photos";
import { Rope } from "@/components/Rope";
import { education, EMAIL, INTRO, LINKEDIN, NAME, organizations, PLACE, work } from "@/content/cv";
import { Out } from "@/components/Out";
import { share } from "@/lib/meta";
import { down, type Pt } from "@/lib/thread";

export const metadata = share("overview", "One-page view");

const TITLE = "scroll-mt-6 font-narrow text-40 font-bold lg:text-56 xl:text-72";
const SECTIONS = [
  ["Experience", "experience"],
  ["Projects", "projects"],
  ["Skills", "skills"],
  ["Education", "education"],
  ["Organizations and achievements", "organizations"],
  ["Contact", "contact"],
];

/** Both strands of a loop, on a frame 40 wide and `drop` + 4 high. */
const loop = (drop: number): Pt[][] =>
  [-1, 1].map((s) => [
    [20 + 3 * s, 0],
    [20 + 11 * s, 2 + drop / 2],
    [20 + 2 * s, 2 + drop],
  ]);

/** A piece of the main thread. It starts and ends upright on the edge of its section, where the next piece goes on. */
const main = (path: Pt[]) => ({ paths: [path], dye: path });

const Section = ({ fill = "", dark, children }: { fill?: string; dark?: boolean; children: ReactNode }) => (
  <section data-theme={dark ? "dark" : undefined} className={`overflow-clip ${fill}`}>
    <div className="sheet">{children}</div>
  </section>
);

/** The thread down the left side of a phone or tablet. */
const Side = () => (
  <div className="absolute inset-y-0 left-0 w-[calc(2*var(--tx))] lg:hidden">
    <Rope frame={[50, 900]} {...main(down(25, 0, 900, 14, 3))} />
  </div>
);

/** Decoration. Loaded lazily so the browser skips the picture of the other theme. */
const Laptop = ({ className, style }: { className: string; style?: CSSProperties }) =>
  ["light", "dark"].map((theme) => (
    // eslint-disable-next-line @next/next/no-img-element -- a static export has no image server
    <img key={theme} className={`in-${theme} absolute ${className}`} style={style} src={`/art/laptop-${theme}.svg`} width={336} height={336} alt="" loading="lazy" />
  ));

/** Metal plug on the end of the thread, pushed into the port at the side of the laptop. */
const Plug = ({ left, top }: { left: string; top: string }) => (
  <span
    className="absolute h-3.5 w-7 -translate-y-1/2 rounded-[4px] border-2 border-(--metal-edge) bg-(--metal)"
    style={{ left, top, rotate: "30deg", transformOrigin: "0 50%" }}
  />
);

const Hero = () => (
  <div className="relative lg:min-h-[max(calc(900*var(--u)),760px)]">
    <div className="relative z-1 px-5 pt-14 sm:px-10 sm:pt-20 lg:px-[calc(56*var(--u))] lg:pt-[calc(108*var(--u))]">
      <h1 data-scroll="" className="max-w-160 font-narrow text-56/[50px] font-bold sm:text-72/[66px] lg:max-w-[calc(860*var(--u))] lg:text-[calc(104*var(--u))]/[0.923]">
        {NAME}
      </h1>
      <p data-scroll="" className="mt-4 max-w-110 sm:text-20 lg:mt-6 lg:max-w-96 xl:max-w-110 xl:text-24/8.5">{INTRO}</p>
      <div data-scroll="" className="mt-5 flex gap-4">
        <DownloadCV />
        <a href={`mailto:${EMAIL}`} className="button outline-line">
          Email me
        </a>
      </div>
      <nav data-scroll="" aria-label="On this page" className="mt-6">
        <p className="text-muted">On this page</p>
        <ul className="grid w-fit grid-flow-col grid-rows-3 gap-x-10 lg:gap-x-14">
          {SECTIONS.map(([name, id]) => (
            <li key={id}>
              <a href={`#${id}`} className="dotted inline-block py-2.75">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>

    <div className="absolute inset-x-0 bottom-0 h-[calc(900*var(--u))] max-lg:hidden">
      <Laptop className="top-[44%] left-[38.33%] w-[23.33%]" />
      <div data-scroll="" className="swing absolute top-[calc(140*var(--u)-22px)] left-[calc(962*var(--u))] w-[calc(392*var(--u))] origin-[50%_22px] [--swing:1.5deg]">
        <Photo />
      </div>
      <Rope
        frame={[1440, 900]}
        {...main([
          [790, 668], [806, 677], [836, 704], [892, 676], [914, 560], [918, 420], [925, 280], [927, 180], [938, 126], [972, 98],
          [1060, 92], [1158, 92], [1256, 92], [1344, 98], [1378, 126], [1390, 180], [1398, 290], [1398, 470], [1384, 640],
          [1310, 752], [1130, 800], [820, 810], [560, 814], [460, 820], [398, 833], [368, 858], [360, 886], [360, 900],
        ])}
      />
      <Plug left={`${(780 / 1440) * 100}%`} top={`${(662.5 / 900) * 100}%`} />
      <div className="absolute top-[calc(90*var(--u))] left-[calc(1158*var(--u)-20px)] h-[calc(52*var(--u))] w-10">
        <Rope near className="[--rope:6px]" frame={[40, 52]} paths={loop(48)} />
      </div>
    </div>

    <div className="relative mt-2 h-198 lg:hidden">
      <Laptop className="top-[9px] size-[277px]" style={{ left: "calc(67.3% - 189.6px)" }} />
      <div data-scroll="" className="swing absolute top-85 left-[53.8%] -ml-40 w-80 origin-[50%_22px] [--swing:1.5deg]">
        <Photo />
      </div>
      <Rope
        frame={[390, 792]}
        {...main([
          [270, 233.5], [284, 243], [330, 270], [318, 312], [240, 322], [140, 306], [60, 318], [30, 352], [25, 390], [23, 468],
          [27, 558], [24.2, 636], [23, 708], [24.2, 766], [24.2, 792],
        ])}
      />
      <Plug left="calc(67.3% - 2px)" top="228.5px" />
      <div className="absolute top-78.5 left-[53.8%] h-12.5 w-10 -translate-x-1/2">
        <Rope near className="[--rope:5px]" frame={[40, 50]} paths={loop(46)} />
      </div>
    </div>
  </div>
);

const Experience = () => {
  const bend: Pt[] = [[360, 0], [360, 10], [352, 34], [320, 58], [210, 76], [112, 88], [72, 108], [62, 132], [62, 144]];
  const straight = down(360, 0, 1000, 14);
  return (
    <div className="relative pt-10 pr-5 pb-6 pl-(--cx) lg:px-[calc(56*var(--u))] lg:pt-14 lg:pb-36">
      <Side />
      <div className="absolute inset-x-0 top-0 bottom-36 max-lg:hidden">
        <Rope frame={[1440, 1000]} {...main(straight)} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-36 max-lg:hidden">
        <Rope className="flat" frame={[1440, 144]} {...main(bend)} />
      </div>
      <h2 data-scroll="" id="experience" className={`${TITLE} lg:pl-[calc(384*var(--u))]`}>
        Experience
      </h2>
      <div className="mt-8 grid gap-8 lg:mt-14 lg:gap-14">
        {work.map((e, i) => {
          const year = e.from[0];
          return (
            <article
              key={e.id}
              className="relative lg:grid lg:min-h-25 lg:grid-cols-[calc(360*var(--u))_calc(360*var(--u))_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-[calc(24*var(--u))]"
            >
              <p data-scroll="" className="mb-2 font-narrow text-56 font-bold [--from:-48px_0] lg:-mt-5 lg:mb-0 lg:text-[calc(104*var(--u))]/none">
                {i && work[i - 1].from[0] === year ? <span className="sr-only">{year}</span> : year}
              </p>
              <div data-scroll="" className="relative lg:row-span-2">
                <h3 className="font-narrow text-32 font-bold xl:text-40">{e.name}</h3>
                <p className="mt-1 text-18 font-bold xl:text-20">{e.role}</p>
                <p className="mt-0.5 text-muted">
                  {e.dates}, {e.city}
                </p>
                <span data-near="" className="knot top-2 left-[calc(var(--tx)-var(--cx)-9px)] size-4.5 lg:hidden" />
              </div>
              <ul data-scroll="" className="points mt-3 [--delay:80ms] lg:row-span-2 lg:mt-1 xl:text-18">
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {/* Hung by one corner. The print turns around the eyelet, so it never leaves the loop. */}
              <div className="relative mt-5 max-w-76.5 lg:col-start-1 lg:row-start-2 lg:mt-2 lg:w-[calc(274*var(--u))]">
                <div data-scroll="" className="hang">
                  <Photos id={e.id} name={e.name} single />
                </div>
                <span className="eyelet absolute top-3.5 right-1 size-6 max-lg:hidden" />
                <div className="absolute top-2.5 left-[calc(100%-16px)] h-8 w-[calc(30*var(--u)+16px)] max-lg:hidden">
                  <Rope near className="[--rope:6px]" frame={[46, 32]} paths={[[[0, 15], [22, 5], [46, 9]], [[0, 17], [22, 28], [46, 25]]]} />
                </div>
              </div>
              <span data-near="" className="knot top-3 left-[calc(304*var(--u)-12px)] size-6 max-lg:hidden" />
            </article>
          );
        })}
      </div>
    </div>
  );
};

/** Short stitches with a gap between them, from x0 to x1. */
function stitches(x0: number, x1: number, y: number, long: number, gap: number): Pt[][] {
  const n = Math.round((x1 - x0 + gap) / (long + gap));
  const space = (x1 - x0 - n * long) / (n - 1);
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + i * (long + space);
    return [
      [x, y],
      [x + long / 2, y - 1.5],
      [x + long, y],
    ];
  });
}

const Education = () => {
  const [itb, ub] = education;
  const enter: Pt[] = [[314, 0], [314, 14], [308, 42], [284, 72], [226, 94], [110, 104], [62, 134], [66, 160], [84, 168]];
  const middle: Pt[] = [[768, 168], [806, 176], [822, 226], [842, 282], [874, 312], [908, 318]];
  return (
    <div className="relative px-5 pt-10 pb-16 sm:px-10 lg:h-200 lg:p-0">
      <Side />
      <div className="absolute inset-0 max-lg:hidden">
        <Rope frame={[1440, 800]} {...main(down(1180, 640, 800, 3))} />
      </div>
      <h2
        data-scroll=""
        id="education"
        className={`${TITLE} max-lg:pl-[calc(var(--cx)-20px)] sm:max-lg:pl-[calc(var(--cx)-40px)] lg:absolute lg:top-14 lg:left-[calc(880*var(--u))]`}
      >
        Education
      </h2>
      {[itb, ub].map((e, i) => (
        <article
          key={e.id}
          data-scroll=""
          className={`woven pull relative mt-7 max-w-140 px-7 pt-9 pb-6 lg:absolute lg:mt-0 lg:max-w-none ${
            i
              ? "border border-line bg-paper [--tilt:4deg] lg:top-75 lg:left-[calc(880*var(--u))] lg:min-h-96 lg:w-[calc(504*var(--u))] lg:px-10 lg:pt-11"
              : "bg-ink text-mist [--tilt:-3deg] lg:top-37.5 lg:left-[calc(56*var(--u))] lg:h-105 lg:w-[calc(740*var(--u))] lg:px-12 lg:pt-12"
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-8 lg:hidden">
            <Rope near frame={[350, 32]} paths={stitches(24, 326, 16, 30, 18)} />
          </div>
          <p className="flex items-baseline gap-4">
            <span className="font-narrow text-72 font-bold lg:text-[calc(104*var(--u))]/[0.92]">{e.gpa}</span>
            <span className={i ? "text-muted" : ""}>GPA out of 4.00</span>
          </p>
          <h3 className={`mt-3 font-narrow text-28 font-bold ${i ? "lg:text-32 xl:text-40" : "lg:text-40 xl:text-56"}`}>{e.name}</h3>
          <p className="mt-2 text-18 font-bold lg:text-20">{e.role}</p>
          {e.points.map((p) => (
            <p key={p} className="mt-2 lg:text-18">
              {p}
            </p>
          ))}
          <p className={`mt-4 ${i ? "text-muted" : "lg:absolute lg:bottom-11"}`}>
            {e.dates}, {e.city}
          </p>
        </article>
      ))}
      <div className="pointer-events-none absolute inset-0 max-lg:hidden">
        <Rope
          frame={[1440, 800]}
          paths={[enter, middle, ...stitches(84, 768, 168, 34, 20), ...stitches(908, 1356, 318, 34, 20)]}
          dye={[...enter, [426, 168], ...middle, [1132, 318], [1366, 318]]}
        />
      </div>
    </div>
  );
};

// Hung from the thread: height of the line above the label, and how long the loop is.
const LABELS = [
  { line: 232, drop: 40, swing: "-3deg", place: "lg:col-start-1" },
  { line: 246, drop: 72, swing: "3deg", place: "lg:col-start-3" },
  { line: 244, drop: 34, swing: "-3deg", place: "lg:col-start-5" },
  { line: 222, drop: 64, swing: "3deg", place: "lg:col-start-7" },
];
const Organizations = () => {
  const [raion, feelIt] = organizations;
  const kind = (name: string, dark?: boolean) => <p className={dark ? "" : "text-muted"}>{name}</p>;
  const bodies = [
    <>
      {kind("Organization")}
      <h3 className="font-narrow text-28 font-bold xl:text-32">{raion.name}</h3>
      <p className="mt-1 text-18 font-bold">{raion.role}</p>
      <p className="mt-2 lg:text-18">{raion.points[0]}</p>
      <p className="mt-3 text-muted">
        {raion.dates}, {raion.city}
      </p>
    </>,
    <>
      {kind("Organization")}
      <h3 className="font-narrow text-28 font-bold xl:text-32">{feelIt.name}</h3>
      <p className="mt-1 text-18 font-bold">{feelIt.role}</p>
      <p className="mt-2 text-muted">
        {feelIt.dates}, {feelIt.city}
      </p>
    </>,
    <>
      {kind("Achievement", true)}
      <h3 className="font-narrow font-bold">
        <span className="block text-72 lg:text-[calc(104*var(--u))]/[0.92]">2nd</span>
        <span className="block text-32 lg:text-40">place</span>
      </h3>
      <p className="mt-2 text-18 font-bold">RAION Hackjam, 2023</p>
      <p className="mt-1 lg:text-18">Mobile app development competition, internal to RAION Community.</p>
    </>,
    <>
      {kind("Course")}
      <h3 className="font-narrow text-28 font-bold xl:text-32">React Developer</h3>
      <p className="mt-1 text-18 font-bold">ID Camp</p>
      <p className="text-muted">2023</p>
    </>,
  ];
  return (
    <div className="relative pt-9 pr-5 pb-10 pl-(--cx) lg:min-h-172.5 lg:pt-12 lg:pr-[calc(56*var(--u))] lg:pb-16 lg:pl-[calc(76*var(--u))]">
      <Side />
      <div className="absolute inset-x-0 top-0 h-75 max-lg:hidden">
        <Rope
          frame={[1440, 300]}
          {...main([[1180, 0], [1180, 14], [1187, 42], [1212, 72], [1262, 100], [1372, 116], [1412, 164], [1366, 208], [1256, 222], [948, 244], [640, 246], [276, 232], [120, 206], [52, 222], [28, 276], [28, 300]])}
        />
      </div>
      <div className="absolute inset-x-0 top-75 bottom-0 max-lg:hidden">
        <Rope className="flat" frame={[1440, 400]} {...main([[28, 0], [28, 30], [32, 180], [28, 370], [28, 400]])} />
      </div>
      <h2 data-scroll="" id="organizations" className={`${TITLE} lg:-ml-[calc(20*var(--u))] lg:max-w-[calc(1080*var(--u))]`}>
        Organizations and achievements
      </h2>
      <div className="mt-8 grid gap-7 pl-5 max-lg:max-w-130 lg:absolute lg:inset-x-0 lg:top-0 lg:mt-0 lg:grid-cols-[400fr_28fr_272fr_22fr_300fr_30fr_256fr] lg:items-start lg:gap-0 lg:pr-[calc(56*var(--u))] lg:pl-[calc(76*var(--u))]">
        {bodies.map((body, i) => {
          const { line, drop, swing, place } = LABELS[i];
          return (
            <article
              key={place}
              data-scroll=""
              className={`swing relative py-5 pr-5 pl-12 lg:row-start-1 lg:mt-(--top) lg:px-6 lg:pt-8 lg:pb-6 ${place} ${i === 2 ? "bg-ink text-mist" : "border border-line bg-paper"}`}
              style={{ "--top": `${line + drop - 20}px`, "--swing": swing, transformOrigin: `50% ${20 - drop}px` } as CSSProperties}
            >
              <span className="eyelet absolute top-5.5 left-2.5 size-6 lg:top-2 lg:left-1/2 lg:-translate-x-1/2" />
              <div className="absolute left-1/2 w-10 -translate-x-1/2 max-lg:hidden" style={{ top: 18 - drop, height: drop + 4 }}>
                <Rope near className="[--rope:6px]" frame={[40, drop + 4]} paths={loop(drop)} />
              </div>
              <div className="absolute top-3.5 -left-13 h-10 w-19 lg:hidden">
                <Rope near className="[--rope:5px]" frame={[76, 40]} paths={[[[0, 14], [35, 7], [74, 19]], [[0, 26], [35, 31], [74, 21]]]} />
              </div>
              {body}
            </article>
          );
        })}
      </div>
    </div>
  );
};

const Device = ({ className, style }: { className: string; style: CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element -- a static export has no image server
  <img data-scroll="" src="/art/email.svg" width={400} height={400} alt="" loading="lazy" className={`absolute max-w-none [--from:0_0] [--to:0_0] ${className}`} style={style} />
);

const Contact = () => (
  <div className="relative px-5 pt-10 pb-10 sm:px-10 lg:min-h-150 lg:px-[calc(56*var(--u))] lg:pt-12">
    <Device className="w-[calc(400*var(--u))] max-lg:hidden" style={{ left: "calc(980 * var(--u))", top: "calc(299px - 209.2 * var(--u))" }} />
    <Device className="size-[247px] lg:hidden" style={{ left: "calc(44.4% - 30.5px)", top: 235 }} />
    <div data-near="" className="absolute inset-x-0 top-0 h-150 max-lg:hidden">
      <div className="plugged absolute inset-0">
        <Rope frame={[1440, 600]} {...main([[860, 300], [890, 303], [950, 322], [1000, 330], [1022, 308], [1029.5, 299.2]])} />
      </div>
      <div className="unplugged absolute inset-0">
        <Rope className="undyed" frame={[1440, 600]} paths={[[[860, 300], [890, 304], [924, 317], [952, 340]]]} />
        <span
          className="absolute h-3.5 w-8 rounded-full border-2 border-(--metal-edge) bg-(--metal)"
          style={{ left: "66%", top: 340, rotate: "36deg", transformOrigin: "0 50%" }}
        />
      </div>
      <Rope
        className="flat"
        frame={[1440, 600]}
        {...main([[28, 0], [28, 24], [32, 90], [26, 200], [34, 270], [84, 296], [300, 300], [600, 304], [830, 300], [860, 300]])}
      />
    </div>
    <div className="absolute inset-x-0 top-0 h-165 lg:hidden">
      <Rope
        frame={[390, 660]}
        {...main([[24.2, 0], [24.2, 16], [26, 70], [24, 130], [40, 164], [200, 166], [340, 164], [362, 186], [330, 214], [180, 230], [110, 268], [94, 330], [122, 392], [159, 390], [173, 364]])}
      />
    </div>
    <h2 data-scroll="" id="contact" className={`${TITLE} max-lg:pl-[calc(var(--cx)-20px)] sm:max-lg:pl-[calc(var(--cx)-40px)]`}>
      Contact
    </h2>
    <div data-scroll="" className="flex h-14 items-end max-lg:mt-4 lg:absolute lg:top-40 lg:h-28">
      <a
        href={`mailto:${EMAIL}`}
        className="pick pt-1 font-narrow text-[min(40px,10.2vw)]/none font-bold max-sm:pl-6.5 sm:max-lg:pl-[calc(var(--cx)-40px)] lg:text-[calc(104*var(--u))]/none"
      >
        {EMAIL}
      </a>
    </div>
    <div data-scroll="" className="relative mt-80 [--delay:80ms] lg:mt-54">
      <Out href={`https://www.${LINKEDIN}/`} className="dotted inline-block py-2.5 text-18 lg:text-24">
        {LINKEDIN}
      </Out>
      <p className="mt-1 text-muted lg:text-18">{PLACE}</p>
      <div className="mt-5 flex items-center justify-between gap-4 print:hidden">
        <DownloadCV />
        <a href="#top" className="dotted py-3">
          Back to top
        </a>
      </div>
    </div>
  </div>
);

export default function Page() {
  return (
    <main id="top" className="overflow-x-clip">
      <Motion />
      <Section>
        <Hero />
      </Section>
      <Section>
        <Experience />
      </Section>
      <Section dark>
        <Projects />
      </Section>
      <Section fill="bg-paper">
        <Skills />
      </Section>
      <Section>
        <Education />
      </Section>
      <Section fill="bg-paper">
        <Organizations />
      </Section>
      <Section dark>
        <Contact />
      </Section>
    </main>
  );
}

import { NAME } from "@/content/cv";

/** 4:5 picture of the owner. */
export const Portrait = ({ className = "" }: { className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- a static export has no image server
  <img src="/photos/me.webp" width={1280} height={1600} alt={NAME} fetchPriority="high" className={`aspect-4/5 w-full object-cover ${className}`} />
);

/** The picture on a paper card with one eyelet, hung on the red thread. */
export const Photo = () => (
  <div className="photo relative border border-line bg-paper px-3 pt-11 pb-3">
    <span className="eyelet absolute top-2.5 left-1/2 size-6 -translate-x-1/2" />
    <Portrait />
  </div>
);

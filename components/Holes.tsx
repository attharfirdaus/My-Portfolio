import { LEVELS, type Skill } from "@/content/cv";

/** Four holes, filled by level. Decoration: the word is always written next to it. */
export const Holes = ({ level }: Pick<Skill, "level">) => (
  <span aria-hidden className="flex shrink-0 gap-[5px] [print-color-adjust:exact]">
    {LEVELS.map((l, i) => (
      <span
        key={l}
        className={`size-3 rounded-full border-2 border-current ${i < LEVELS.length - LEVELS.indexOf(level) ? "bg-current" : ""}`}
      />
    ))}
  </span>
);

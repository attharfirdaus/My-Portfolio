import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  { ignores: ["out", ".next", "next-env.d.ts"] },
  ...next,
  ...ts,
  // The frame loop moves things through refs on purpose, without React renders.
  { files: ["components/Scene.tsx"], rules: { "react-hooks/immutability": "off" } },
];
export default config;

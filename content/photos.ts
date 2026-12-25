export type Shot = {
  /** public/photos/<file>.webp, and <file>-800.webp when it is wider than 800. */
  file: string;
  width: number;
  height: number;
  caption: string;
  /** Which part of a tall photo its 16:10 print shows, in percent from the top. The middle when missing. */
  top?: number;
};

/**
 * Documentation photos by project slug or experience id. Each caption is the name the owner gave the file.
 * A place that is not listed has no photos and shows nothing: PAUD Connect has none.
 */
export const photos: Record<string, Shot[] | undefined> = {
  sayang: [
    { file: "sayang-1", width: 1600, height: 900, caption: "Sayang Launching (1)" },
    { file: "sayang-2", width: 1600, height: 900, caption: "Sayang Launching (2)" },
    { file: "sayang-3", width: 1600, height: 900, caption: "Sayang Launching (3)" },
    { file: "sayang-4", width: 1600, height: 900, caption: "Sayang Launching (4)" },
  ],
  "lms-hphc": [
    { file: "lms-hphc-1", width: 900, height: 1600, caption: "First Meeting LMS HPHC", top: 58 },
    { file: "lms-hphc-2", width: 900, height: 1600, caption: "Final Presentation", top: 76 },
    { file: "lms-hphc-3", width: 1600, height: 1067, caption: "After Final Presentation" },
  ],
  "dark-mode": [
    { file: "dark-mode-1", width: 1600, height: 1200, caption: "WFC for Dark Mode" },
  ],
  dibimbing: [
    { file: "dibimbing-1", width: 1200, height: 1600, caption: "Final Project", top: 75 },
    { file: "dibimbing-2", width: 1600, height: 1067, caption: "Farewell Party" },
    { file: "dibimbing-3", width: 1600, height: 900, caption: "Summer Party" },
    { file: "dibimbing-4", width: 1600, height: 900, caption: "Earth Day" },
    { file: "dibimbing-5", width: 1600, height: 1067, caption: "Photobooth MSIB" },
    { file: "dibimbing-6", width: 900, height: 1600, caption: "Collage", top: 0 },
  ],
  cakrawala: [
    { file: "cakrawala-1", width: 1280, height: 960, caption: "Hari Pertama Asisten Dosen Cakrawala University" },
  ],
  filkom: [
    { file: "filkom-1", width: 1152, height: 648, caption: "Foto Bersama Mahasiswa Praktikum" },
  ],
  itb: [
    { file: "itb-1", width: 1103, height: 1600, caption: "Seminar Tesis 1", top: 67 },
    { file: "itb-2", width: 900, height: 1600, caption: "Seminar Tesis 1 (2)", top: 62 },
    { file: "itb-3", width: 1600, height: 900, caption: "Perwalian Semester 2" },
    { file: "itb-4", width: 900, height: 1600, caption: "Penerimaan Mahasiswa Baru Pascasarjana" },
  ],
  brawijaya: [
    { file: "brawijaya-1", width: 1066, height: 1600, caption: "Wisuda", top: 60 },
    { file: "brawijaya-2", width: 960, height: 1280, caption: "Yudisium", top: 76 },
    { file: "brawijaya-3", width: 1200, height: 1600, caption: "Sidang Skripsi", top: 70 },
    { file: "brawijaya-4", width: 1232, height: 816, caption: "Foto Angkatan" },
    { file: "brawijaya-5", width: 1200, height: 1600, caption: "KKN", top: 76 },
  ],
  raion: [
    { file: "raion-1", width: 590, height: 1279, caption: "Juara 2 RAION Hackjam", top: 53 },
  ],
  "feel-it": [
    { file: "feel-it-1", width: 1600, height: 1060, caption: "FEEL-IT (1)" },
    { file: "feel-it-2", width: 1600, height: 1060, caption: "FEEL-IT (2)" },
    { file: "feel-it-3", width: 1600, height: 1060, caption: "FEEL-IT (3)" },
    { file: "feel-it-4", width: 1600, height: 1060, caption: "FEEL-IT (4)" },
  ],
};

// Loads the lecture lessons (content/lecture/*.json). Two tracks share one folder:
// "harness" (build a coding-agent harness from an empty loop) and "frontier" (from-scratch ML).
import fs from "node:fs";
import path from "node:path";

export const TRACKS = ["harness", "frontier"];
const DIR = path.join(process.cwd(), "content", "lecture");

function readLesson(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8"));
  } catch (error) {
    throw new Error(`content/lecture/${file} is not valid JSON: ${error.message}`);
  }
}

export function listLessons(track) {
  if (!TRACKS.includes(track)) throw new Error(`Unknown track "${track}"`);
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map(readLesson)
    .filter((l) => l.track === track)
    .sort((a, b) => a.order - b.order);
}

export function getLesson(track, id) {
  return listLessons(track).find((l) => l.id === id) ?? null;
}

export function lessonTrackOf(id) {
  for (const track of TRACKS) if (listLessons(track).some((l) => l.id === id)) return track;
  return null;
}

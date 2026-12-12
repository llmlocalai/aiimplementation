/** @type {import('next').NextConfig} */

// Pages removed in the deep audit of 2026-12-12 (see /improve/audit, v4) send readers to the page that replaced them.
const MOVED = {
  how: "loop",
  blocks: "loop",
  build: "harness/h0-empty-loop",
  playbook: "harness/h8-rent-the-loop",
  community: "harness",
  exams: "loop",
  process: "improve/audit",
  journal: "improve/audit",
};

export default {
  async redirects() {
    const moved = Object.entries(MOVED).flatMap(([from, to]) => [
      { source: `/:lang(en|zh)/${from}`, destination: `/:lang/${to}`, permanent: false },
      { source: `/:lang(en|zh)/${from}/:rest*`, destination: `/:lang/${to}`, permanent: false },
    ]);
    return [{ source: "/", destination: "/en", permanent: false }, ...moved];
  },
};

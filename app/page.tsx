"use client";

import Image from "next/image";
import {
  memo, useCallback, useEffect, useLayoutEffect, useRef, useState,
  type CSSProperties, type FormEvent, type PointerEvent as RPointerEvent, type ReactNode,
} from "react";

/* ───────────── config ───────────── */

const OPEN_K = 2.2; // zooming past this near a cluster opens its page
const REARM_K = 1.7; // after closing, zoom back below this before another page can open
const PAGE_K = 1.3; // zoom the graph sits at behind an open page
const MIN_K = 0.2;
const MAX_K = 4;
// Contact details from augle.ai/contact. shortcut: WhatsApp assumes the phone number is on WhatsApp, and LinkedIn
// and the map location are placeholders; swap in the real profile URL and office address when known.
const PHONE = "+91-8108148186";
const EMAIL = "info@augle.ai";
const CONTACT_URLS = { email: `mailto:${EMAIL}`, whatsapp: "https://wa.me/918108148186", linkedin: "https://www.linkedin.com/" };
const MAP_EMBED = "https://www.google.com/maps?q=Saki+Naka,+Andheri+East,+Mumbai&output=embed";

/* ───────────── images from public/assets, numbered as in the original site export ───────────── */

type Pic = { file: string; w: number; h: number; alt: string; caption?: string };
const PICS = {
  "01": { file: "augle_01_08d555_4723c388a6644ad1a269d93637a7b731f000.jpg", w: 960, h: 540, alt: "An Augle system on a yellow gantry working a stone block in a workshop" },
  "02": { file: "augle_02_0da768_8b89980121844d37be099f0dbe33e3e3.png", w: 6, h: 6, alt: "" },
  "03": { file: "augle_03_08d555_82398bdae71a4464ad7b2b9d435a02cb_mv2.png", w: 1276, h: 1181, alt: "Augle AI" },
  "04": { file: "augle_04_nsplsh_2d6e3546336648306c4959_mv2_d_3648_5472_s_4_2.jpg", w: 3648, h: 5472, alt: "" },
  "05": { file: "augle_05_08d555_51c38e1f2d9c46aabc3d15f2aa95b361_mv2.png", w: 746, h: 847, alt: "What it is: because the current machinery was not designed to fully utilize all three aspects of modern technologies (mechanical systems, electrical systems and artificial intelligence), its functionality is limited." },
  "06": { file: "augle_06_08d555_8a98d9107f5b4d98855d41bbc4520b87_mv2.png", w: 760, h: 845, alt: "What it could be: Augle.Ai paves the path for the new generation of technology. Each line of python code works in collaboration with all the gears and circuit boards inside to produce intelligence and versatility that opens up possibilities like never before." },
  "07": { file: "augle_07_08d555_87c357f1e13a4fd897fa1914453daec2_mv2.jpeg", w: 1280, h: 854, alt: "Close-up of a circuit board" },
  "08": { file: "augle_08_f1d5689280c6462ea92b06c169b00597.jpg", w: 4896, h: 3264, alt: "A humanoid robot holding a tablet" },
  "09": { file: "augle_09_08d555_9d95b3b168d742b6a7fbd84df80c0c79_mv2.jpeg", w: 870, h: 1160, alt: "A heap of metal gears" },
  "10": { file: "augle_10_11062b_29e49833d7984745bd4edb654c063681_mv2.jpg", w: 5500, h: 3667, alt: "Two white robot arms working over rows of plants" },
  "11": { file: "augle_11_08d555_527896deeb624846be698e032a420f14f003.jpg", w: 960, h: 640, alt: "Image reading demo: an address, a QR code and a label detected on a card", caption: "Image reading: barcode, OCR and label" },
  "12": { file: "augle_12_08d555_19b946820d6c462d826d72de360f434ff003.jpg", w: 960, h: 640, alt: "Assembled object detection demo: fuses in a fuse box identified and counted", caption: "Assembled object detection" },
  "13": { file: "augle_13_08d555_5c96c7ba448244a18db19126d19a9f5ef003.jpg", w: 960, h: 640, alt: "3D vision demo: a bearing measured inside a 3D bounding box", caption: "3D vision" },
  "14": { file: "augle_14_08d555_0646332a49fb408a91505e994abbac38f003.jpg", w: 960, h: 640, alt: "Defect detection demo: a patch, a scratch and crazing marked on a concrete surface", caption: "Defect detection" },
  "15": { file: "augle_15_08d555_56f805965fbc47ccbdba06087e7d13a1f003.jpg", w: 960, h: 640, alt: "Dimension analysis demo: bearing diameters measured and the units counted", caption: "Dimension analysis" },
  "16": { file: "augle_16_08d555_78831b50642d4201b1aa880244d8c49e_mv2.jpeg", w: 900, h: 923, alt: "Illustration of a robot arm picking parts from a bin" },
  "17": { file: "augle_17_08d555_b4f6a54420b4439a82880d02148c14c1_mv2.png", w: 937, h: 925, alt: "A robot arm inside a machining cell" },
  "18": { file: "augle_18_08d555_003cbbf2ffa04b6bb7a72d93f6d388e9_mv2.jpeg", w: 800, h: 510, alt: "A robot-held fiber laser cutting a metal tube" },
  "19": { file: "augle_19_08d555_854287f619b24f889070f3fea7c05032_mv2.jpeg", w: 1280, h: 853, alt: "A robot arm scanning a car door panel with a blue-light scanner" },
  "20": { file: "augle_20_08d555_c7b24a113d1c48b3bef08b19c3c0c20d_mv2.jpeg", w: 1024, h: 521, alt: "A collaborative robot sanding a curved wooden surface" },
  "21": { file: "augle_21_08d555_cde23927c1e64390a842fb436041a7e1_mv2.jpg", w: 3000, h: 1687, alt: "Abstract white blocks framed by thin rectangles" },
  "22": { file: "augle_22_nsplsh_f571f9370db540718e322e875de9f41b_mv2.jpg", w: 7576, h: 5051, alt: "A worker inspecting grain under a magnifying lamp" },
  "23": { file: "augle_23_nsplsh_36f3ad9862ce47ed89bc3bb34dd14913_mv2.jpg", w: 2426, h: 1728, alt: "A laptop showing a dashboard of charts" },
  "24": { file: "augle_24_nsplsh_d6c1d1852a6945ceacd8c6880d22def4_mv2.jpg", w: 4229, h: 2819, alt: "A team sketching wireframes with sticky notes" },
  "25": { file: "augle_25_11062b_14ba1d8da9c0437eadbf3680c3309937_mv2.jpg", w: 7360, h: 4912, alt: "A developer writing code at a desktop computer" },
  "26": { file: "augle_26_nsplsh_686f69764d3031632d7667_mv2.jpg", w: 7952, h: 5304, alt: "An engineer reviewing a CAD drawing on screen" },
  "27": { file: "augle_27_nsplsh_6166c75ed4444932ac7c1be76ab31122_mv2.jpg", w: 5680, h: 3776, alt: "Looking up through the steel lattice of a transmission tower" },
  "28": { file: "augle_28_08d555_77b57c43f4cb4e23825b2621efa8fa25_mv2.jpg", w: 738, h: 479, alt: "A collaborative robot picking black parts from a crate" },
  "29": { file: "augle_29_11062b_05e45a6544f041eaa9d9aa1d4fbbe0ae_mv2.jpg", w: 5000, h: 3333, alt: "Two technicians in hard hats fixing equipment" },
  "30": { file: "augle_30_nsplsh_4959555f596d4d526d3773_mv2_d_6000_4000_s_4_2.jpg", w: 6000, h: 4000, alt: "A man on a phone call" },
  "31": { file: "augle_31_11062b_b0a342e9f6994d5d8def284763b5ce38_mv2.jpg", w: 3000, h: 2000, alt: "Aisles of stocked shelves in a large warehouse" },
  "32": { file: "augle_32_08d555_ad45c6661a134f1cae07064b8b483052_mv2.jpeg", w: 1094, h: 1034, alt: "Owais Chunawala speaking at an event" },
  "33": { file: "augle_33_08d555_d901f42161f6486e9f70057ce86b9833_mv2.jpeg", w: 1280, h: 847, alt: "On stage at a Dialogue with Stakeholders event", caption: "Dialogue with Stakeholders" },
  "34": { file: "augle_34_08d555_024bcb8c1d40481887372de227179e57_mv2.jpeg", w: 1280, h: 634, alt: "Group photo at the final evaluation and award ceremony of the 9th International Innovative Entrepreneurial Competition" },
  "35": { file: "augle_35_08d555_768d3a36fead4f17bcb2c798a4f71cf5_mv2.jpeg", w: 1280, h: 837, alt: "Winners holding prize cheques on stage at E-Summit" },
  "36": { file: "augle_36_08d555_223f3f4235314dc8aeb315298264c379_mv2.jpeg", w: 1280, h: 844, alt: "Group photo at GDC's I-NCUBATE programme" },
  "37": { file: "augle_37_08d555_84c0cfce5b414db2b067fb8782cb5df2_mv2.png", w: 512, h: 512, alt: "" },
  "38": { file: "augle_38_48a2a42b19814efaa824450f23e8a253.png", w: 200, h: 200, alt: "" },
  "39": { file: "augle_39_11062b_8b3cbae79dcb4a55b4ec2bac32f88d96_mv2.png", w: 201, h: 201, alt: "" },
  "40": { file: "augle_40_nsplsh_69307039313669712d6577_mv2_d_3936_2624_s_4_2.jpg", w: 3936, h: 2624, alt: "" },
  "41": { file: "augle_41_08d555_c7e0ba6d0d5d49adb1b4ea911f615fb8_mv2.png", w: 190, h: 191, alt: "" },
  "42": { file: "augle_42_11062b_7dcffe5daf2944b7be0a46ac6d472634_mv2.png", w: 201, h: 201, alt: "" },
  "43": { file: "augle_43_11062b_dc9641e157b2422b9f6a74d9b2b07f84_mv2.png", w: 201, h: 201, alt: "" },
} satisfies Record<string, Pic>;
type PicId = keyof typeof PICS;
const asset = (id: PicId) => `/assets/${PICS[id].file}`;
const VIDEO = "/assets/augle-ai-home-video.mp4";

const ASPECTS: [PicId, string][] = [["09", "Mechanical systems"], ["07", "Electrical systems"], ["08", "Artificial intelligence"]];
const CONTACTS: { label: string; href: string; icon: PicId; line: PicId }[] = [
  { label: "Email us", href: CONTACT_URLS.email, icon: "37", line: "41" },
  { label: "WhatsApp", href: CONTACT_URLS.whatsapp, icon: "39", line: "43" },
  { label: "LinkedIn", href: CONTACT_URLS.linkedin, icon: "38", line: "42" },
];

/* ───────────── content: one master node per part of the site ───────────── */

type ClusterId = "overview" | "vision" | "robotics" | "quality" | "deployment" | "services" | "company";
type Cluster = { id: ClusterId; num: string; title: string; blurb: string; accent: string; thumb: PicId; cover?: PicId };
type Item = { id: string; parent: string; label: string; text: string; tag?: string; imgs?: PicId[] };

const CLUSTERS: Cluster[] = [
  { id: "overview", num: "00", title: "Overview", blurb: "Every vision system we build for the factory floor, from 2D inspection to 3D robotics, in one place.", accent: "#F3F2EC", thumb: "01" },
  { id: "vision", num: "01", title: "Vision", blurb: "Cameras and models that turn a production line into data you can act on.", accent: "#9DFF6E", thumb: "21", cover: "21" },
  { id: "robotics", num: "02", title: "Robotics", blurb: "Vision-guided robots that adapt to each part instead of a fixed program.", accent: "#FFB547", thumb: "10", cover: "10" },
  { id: "quality", num: "03", title: "Quality", blurb: "Every part checked to the same standard, every shift.", accent: "#FF7A59", thumb: "22", cover: "22" },
  { id: "deployment", num: "04", title: "Deployment", blurb: "No rip-and-replace. Augle works alongside the line you already have.", accent: "#3FE07D", thumb: "27", cover: "27" },
  { id: "services", num: "05", title: "Services", blurb: "One partner from the first site visit to years of support.", accent: "#7CC8FF", thumb: "24" },
  { id: "company", num: "06", title: "Company", blurb: "Engineered in Mumbai, India.", accent: "#E8D9B5", thumb: "32" },
];
const CLUSTER = Object.fromEntries(CLUSTERS.map((c) => [c.id, c])) as Record<ClusterId, Cluster>;

const SERVICE_STEPS = ["Identification & scoping", "Hardware sourcing", "Software development", "Build & customise", "Deployment", "End-to-end testing", "Maintenance", "Post-sale support"];
const STEP_IMGS: PicId[] = ["24", "31", "25", "26", "01", "23", "29", "30"];

// Parents are listed before their children.
const ITEMS: Item[] = [
  { id: "v2d", parent: "vision", label: "2D image processing", text: "Read, measure, sort and count parts from a standard camera feed." },
  { id: "v-read", parent: "v2d", label: "Read", text: "Read what is on a part from the camera feed.", imgs: ["11"] },
  { id: "v-measure", parent: "v2d", label: "Measure", text: "Measure part size from a standard camera.", tag: "SIZE" },
  { id: "v-sort", parent: "v2d", label: "Sort", text: "Sort parts by what the camera sees." },
  { id: "v-count", parent: "v2d", label: "Count", text: "Count parts as they pass the camera.", imgs: ["12"] },
  { id: "v3d", parent: "vision", label: "3D point clouds", text: "Depth cameras capture shape, not just pixels, so robots know where a part is and how it sits.", imgs: ["13"] },
  { id: "v-depth", parent: "v3d", label: "Depth map", text: "Shape captured as depth, not just pixels." },
  { id: "v-pose", parent: "v3d", label: "Part position", text: "Where a part is and how it sits, handed to the robot." },

  { id: "r-bin", parent: "robotics", label: "Bin picking", text: "Locate and grab randomly placed parts straight from a bin, with no fixtures or trays.", imgs: ["28", "16"] },
  { id: "r-grasp", parent: "r-bin", label: "Grasp point", text: "The pick location found on each part in the bin.", tag: "GRASP POINT" },
  { id: "r-mill", parent: "robotics", label: "Robot milling", text: "Toolpaths that follow the real part on the table, not only the CAD model.", imgs: ["17"] },
  { id: "r-path", parent: "r-mill", label: "Live toolpath", text: "A toolpath fitted to the part actually on the table.", tag: "TOOLPATH · LIVE" },
  { id: "r-laser", parent: "robotics", label: "Laser cutting", text: "Find seams and edges on each sheet so every cut lands where it should.", imgs: ["18"] },
  { id: "r-seam", parent: "r-laser", label: "Seam finding", text: "Seams and edges located on every sheet before the cut.", tag: "SEAM FOUND" },

  { id: "q-insp", parent: "quality", label: "Component inspection", text: "Catch defects and dimension errors before a part moves down the line.", imgs: ["19"] },
  { id: "q-defect", parent: "q-insp", label: "Defect detection", text: "Damage like a chipped edge, flagged before the part moves on.", tag: "DEFECT · CHIP", imgs: ["14"] },
  { id: "q-tol", parent: "q-insp", label: "Tolerance check", text: "Dimensions checked against tolerance on every part.", tag: "Ø IN TOLERANCE", imgs: ["15"] },
  { id: "q-surf", parent: "quality", label: "Surface finishing", text: "Map the surface in 3D, then grind, polish or paint it evenly.", imgs: ["20"] },
  { id: "q-height", parent: "q-surf", label: "Height map", text: "The surface mapped in 3D before finishing.", tag: "HEIGHT MAP" },
  { id: "q-finish", parent: "q-surf", label: "Grind · polish · paint", text: "Finishing applied evenly across the mapped surface." },

  { id: "d-mount", parent: "deployment", label: "Mount", text: "Fit a camera over the belt or cell. No changes to the machine itself." },
  { id: "d-deploy", parent: "deployment", label: "Deploy", text: "Vision models trained on your parts, running on site." },
  { id: "d-integrate", parent: "deployment", label: "Integrate", text: "Connect to your robots, PLCs and existing workflow." },
  { id: "d-robots", parent: "d-integrate", label: "Robots", text: "Augle talks to the robots already on your line." },
  { id: "d-plcs", parent: "d-integrate", label: "PLCs", text: "Augle connects to the PLCs that run your line." },
  { id: "d-act", parent: "deployment", label: "Act", text: "The system sees, decides and triggers the right action, every cycle." },

  ...SERVICE_STEPS.map((label, i) => ({ id: `s${i + 1}`, parent: "services", label, text: `Step ${i + 1} of ${SERVICE_STEPS.length}, from the first site visit to years of support.`, imgs: [STEP_IMGS[i]] })),

  { id: "c-founder", parent: "company", label: "Owais Chunawala", text: "Founder · IIT Bombay", imgs: ["32", "33"] },
  { id: "c-eureka", parent: "company", label: "Eureka! 2018", text: "Winner", tag: "[DETAIL ABOUT THE EUREKA! 2018 WIN]", imgs: ["35"] },
  { id: "c-ntust", parent: "company", label: "NTUST", text: "Finalist", tag: "[DETAIL ABOUT THE NTUST FINAL]", imgs: ["34"] },
  { id: "c-incubate", parent: "company", label: "I-NCUBATE", text: "Cohort", tag: "[DETAIL ABOUT THE I-NCUBATE COHORT]", imgs: ["36"] },
  { id: "c-mumbai", parent: "company", label: "Mumbai, India", text: "Engineered in Mumbai, India." },
];

// Where sections of the site depend on each other.
const CROSS: [string, string][] = [
  ["v3d", "r-bin"],
  ["v3d", "q-surf"],
  ["v2d", "q-insp"],
  ["d-mount", "vision"],
  ["d-robots", "robotics"],
  ["d-deploy", "s5"],
  ["q-height", "v-depth"],
];

const kids = (parent: string) => ITEMS.filter((i) => i.parent === parent);
const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<string, Item>;

/* ───────────── force-directed simulation ───────────── */

type N = {
  id: string; cluster: ClusterId; label: string; level: 0 | 1 | 2 | 3; parent: N | null;
  r: number; charge: number; col: number;
  x: number; y: number; vx: number; vy: number;
  sx: number; sy: number; ang: number; // drawn position and the direction its thread arrives from
  amp: number; w: number; ph: number; // pendulum swing around the parent
};
type E = { a: N; b: N; len: number; k: number; kind: "tree" | "chain" | "cross" };

const LEN = { spoke: 430, leaf: 160, sub: 100, chain: 120, cross: 320 }; // long threads

function buildGraph() {
  const byId = new Map<string, N>();
  const add = (id: string, cluster: ClusterId, label: string, level: N["level"], parent: N | null, x: number, y: number) => {
    const charW = [7, 4.8, 3.3, 3][level]; // half label width per character, so labels don't collide
    const len = [1, LEN.spoke, LEN.leaf, LEN.sub][level];
    byId.set(id, {
      id, cluster, label, level, parent, x, y, vx: 0, vy: 0, sx: x, sy: y, ang: Math.PI / 2,
      r: [18, 10, 3.6, 2.8][level], charge: [300, 200, 25, 20][level],
      col: Math.max([44, 30, 18, 18][level], label.length * charW),
      // a longer thread swings slower, like a pendulum (period ∝ √length). Children lag their parent;
      // siblings share a rate and nearly a phase, so they sway together instead of swinging into each other.
      amp: [0, 0.02, 0.1, 0.15][level],
      w: (2 * Math.PI) / (360 * Math.sqrt(len)),
      ph: level === 1 ? Math.random() * Math.PI * 2 : parent ? parent.ph - 0.9 + (Math.random() - 0.5) * 0.2 : 0,
    });
  };
  add("overview", "overview", "augle", 0, null, 0, 0);
  const core = byId.get("overview")!;
  const hubs = CLUSTERS.slice(1);
  hubs.forEach((c, i) => {
    const a = (i / hubs.length) * Math.PI * 2 - Math.PI / 2;
    add(c.id, c.id, c.title, 1, core, Math.cos(a) * LEN.spoke, Math.sin(a) * LEN.spoke);
  });
  for (const it of ITEMS) {
    const p = byId.get(it.parent)!;
    const sib = kids(it.parent);
    const a = (sib.indexOf(it) / sib.length) * Math.PI * 2 + Math.atan2(p.y, p.x); // siblings in order, so the services chain forms a ring
    const len = p.level === 1 ? LEN.leaf : LEN.sub;
    add(it.id, p.cluster, it.label, p.level === 1 ? 2 : 3, p, p.x + Math.cos(a) * len, p.y + Math.sin(a) * len);
  }
  const es: E[] = [];
  const link = (a: string, b: string, len: number, k: number, kind: E["kind"]) =>
    es.push({ a: byId.get(a)!, b: byId.get(b)!, len, k, kind });
  hubs.forEach((c) => link("overview", c.id, LEN.spoke, 0.08, "tree"));
  ITEMS.forEach((it) => link(it.parent, it.id, byId.get(it.parent)!.level === 1 ? LEN.leaf : LEN.sub, 0.12, "tree"));
  SERVICE_STEPS.slice(1).forEach((_, i) => link(`s${i + 1}`, `s${i + 2}`, LEN.chain, 0.04, "chain")); // the services process reads as a chain
  CROSS.forEach(([a, b]) => link(a, b, LEN.cross, 0.006, "cross"));
  return { byId, ns: [...byId.values()], es };
}

function tick(ns: N[], es: E[], alpha: number) {
  for (let i = 0; i < ns.length; i++) {
    const a = ns[i];
    for (let j = i + 1; j < ns.length; j++) {
      const b = ns[j];
      let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
      const d = Math.sqrt(d2);
      // many-body repulsion (falls off ~1/d, like d3)
      const fa = (b.charge * alpha) / d2, fb = (a.charge * alpha) / d2;
      a.vx -= dx * fa; a.vy -= dy * fa;
      b.vx += dx * fb; b.vy += dy * fb;
      // collision on node + label footprint, applied as a position fix so it holds after the sim cools
      const min = a.col + b.col;
      if (d < min) {
        const push = ((min - d) / d) * 0.25;
        a.x -= dx * push; a.y -= dy * push;
        b.x += dx * push; b.y += dy * push;
      }
    }
  }
  for (const e of es) {
    const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.hypot(dx, dy) || 1;
    const f = ((d - e.len) / d) * e.k * alpha;
    e.a.vx += dx * f; e.a.vy += dy * f;
    e.b.vx -= dx * f; e.b.vy -= dy * f;
  }
  for (const n of ns) {
    if (n.level === 0) { n.x = n.y = n.vx = n.vy = 0; continue; } // the Augle core is pinned at the origin
    n.vx = (n.vx - n.x * 0.002 * alpha) * 0.6;
    n.vy = (n.vy - n.y * 0.002 * alpha) * 0.6;
    n.x += n.vx; n.y += n.vy;
  }
}

/* ───────────── camera + render ───────────── */

type Cam = { x: number; y: number; k: number };
type Engine = ReturnType<typeof buildGraph> & {
  cam: Cam; alpha: number; W: number; H: number; dpr: number;
  tween: { from: Cam; to: Cam; t0: number; dur: number; done?: () => void } | null;
  armed: boolean; cooldown: number; pageOpen: boolean;
  follow: ClusterId | null; followP: number; // the part of the page being read, which the camera follows
  hover: N | null; near: N | null; focus: [number, number] | null;
  drag: { x: number; y: number; cx: number; cy: number; moved: boolean } | null;
  logo: HTMLImageElement | null;
  reduce: boolean;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const at = (e: Engine, wx: number, wy: number, k: number): Cam => ({ k, x: e.W / 2 - wx * k, y: e.H / 2 - wy * k });

function flyTo(e: Engine, to: Cam, done?: () => void) {
  e.tween = { from: { ...e.cam }, to, t0: performance.now(), dur: e.reduce ? 0 : 750, done };
}
function zoomAt(e: Engine, sx: number, sy: number, f: number) {
  e.tween = null;
  const k = clamp(e.cam.k * f, MIN_K, MAX_K);
  e.cam.x = sx - (sx - e.cam.x) * (k / e.cam.k);
  e.cam.y = sy - (sy - e.cam.y) * (k / e.cam.k);
  e.cam.k = k;
}
function fitView(e: Engine): Cam {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const n of e.ns) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
  const k = clamp(Math.min(e.W / (x1 - x0 + 260), (e.H - 150) / (y1 - y0 + 200)), MIN_K, 1.2);
  return { k, x: e.W / 2 - ((x0 + x1) / 2) * k, y: e.H / 2 + 10 - ((y0 + y1) / 2) * k };
}

function nodeAt(e: Engine, sx: number, sy: number) {
  const wx = (sx - e.cam.x) / e.cam.k, wy = (sy - e.cam.y) / e.cam.k;
  let best: N | null = null, bd = Infinity;
  for (const n of e.ns) {
    const d = Math.hypot(n.sx - wx, n.sy - wy);
    if (d < Math.max(n.level >= 2 ? n.r * 2.4 : n.r + 4, 12 / e.cam.k) && d < bd) { best = n; bd = d; }
  }
  return best;
}

// Dangling: each node hangs off its parent and swings like a pendulum. Parents are placed first,
// and children lag them, so a swing ripples down every thread.
function place(e: Engine, t: number) {
  for (const n of e.ns) {
    const p = n.parent;
    if (!p) { n.sx = n.x; n.sy = n.y; continue; }
    const dx = n.x - p.x, dy = n.y - p.y;
    const th = e.reduce ? 0 : n.amp * Math.sin(t * n.w + n.ph);
    const c = Math.cos(th), s = Math.sin(th);
    n.sx = p.sx + dx * c - dy * s;
    n.sy = p.sy + dx * s + dy * c;
  }
}

function draw(ctx: CanvasRenderingContext2D, e: Engine, t: number, fonts: { sans: string; mono: string }) {
  const { cam, dpr } = e;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, e.W * dpr, e.H * dpr);
  ctx.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.x, dpr * cam.y);
  place(e, t);

  const h = e.hover;
  const lit = new Set<string>();
  if (h) { lit.add(h.id); for (const ed of e.es) if (ed.a === h || ed.b === h) { lit.add(ed.a.id); lit.add(ed.b.id); } }

  // threads: long and hairline-thin; runs that cross sideways sag like hanging string
  ctx.lineCap = "round";
  for (const ed of e.es) {
    const on = !h || ed.a === h || ed.b === h;
    const c = CLUSTER[ed.b.cluster].accent;
    const ax = ed.a.sx, ay = ed.a.sy, bx = ed.b.sx, by = ed.b.sy;
    const cx = (ax + bx) / 2, cy = (ay + by) / 2 + Math.abs(bx - ax) * (ed.kind === "cross" ? 0.05 : 0.09);
    if (ed.kind === "tree") ed.b.ang = Math.atan2(by - cy, bx - cx);
    ctx.strokeStyle = c;
    ctx.shadowColor = c;
    ctx.shadowBlur = h && on ? 8 : 3;
    ctx.globalAlpha = h ? (on ? 0.95 : 0.06) : ed.kind === "cross" ? 0.3 : 0.6;
    ctx.lineWidth = (ed.a.level === 0 ? 1 : ed.b.level === 3 ? 0.6 : 0.75) / cam.k;
    ctx.setLineDash(ed.kind === "cross" ? [3 / cam.k, 7 / cam.k] : []);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(cx, cy, bx, by); ctx.stroke();
  }
  ctx.setLineDash([]);

  // approach ring: how close the nearest cluster is to opening
  const near = e.near;
  if (near && !e.pageOpen) {
    const hub = e.byId.get(near.cluster)!;
    const p = clamp((cam.k - 1) / (OPEN_K - 1), 0, 1);
    if (p > 0) {
      ctx.globalAlpha = 0.9; ctx.shadowBlur = 10; ctx.strokeStyle = ctx.shadowColor = CLUSTER[near.cluster].accent;
      ctx.lineWidth = 1.5 / cam.k;
      ctx.beginPath(); ctx.arc(hub.sx, hub.sy, hub.r + 14, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
    }
  }

  // nodes
  for (const n of e.ns) {
    const c = CLUSTER[n.cluster].accent;
    ctx.globalAlpha = h && !lit.has(n.id) ? 0.18 : 1;
    ctx.shadowColor = c;
    ctx.shadowBlur = n === h ? 14 : 6;
    if (n.level === 0) {
      const g = ctx.createRadialGradient(n.sx, n.sy, 0, n.sx, n.sy, n.r * 3.2);
      g.addColorStop(0, "rgba(40,150,255,0.35)"); g.addColorStop(1, "rgba(40,150,255,0)");
      ctx.shadowBlur = 0; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r * 3.2, 0, Math.PI * 2); ctx.fill();
      const logo = e.logo;
      if (logo?.complete && logo.naturalWidth) {
        const w = n.r * 2.6, lh = (w * logo.naturalHeight) / logo.naturalWidth;
        ctx.drawImage(logo, n.sx - w / 2, n.sy - lh / 2, w, lh);
      } else {
        ctx.strokeStyle = c; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (n.level === 1) {
      const pulse = 1 + (e.reduce ? 0 : Math.sin(t * 0.002 + n.ph) * 0.08);
      const g = ctx.createRadialGradient(n.sx, n.sy, 0, n.sx, n.sy, n.r * 3 * pulse);
      g.addColorStop(0, c + "44"); g.addColorStop(1, c + "00");
      ctx.shadowBlur = 0; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r * 3 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 8; ctx.fillStyle = "#0B0D0C"; ctx.strokeStyle = c; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r * 0.34, 0, Math.PI * 2); ctx.fill();
    } else {
      // pendant: a long, thin bead hanging along its thread
      ctx.fillStyle = n.level === 2 ? c : "#0B0D0C"; ctx.strokeStyle = c; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(n.sx, n.sy, n.r * 2.4, n.r * 0.85, n.ang, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (n === h) {
      ctx.strokeStyle = c; ctx.lineWidth = 1.2 / cam.k;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, (n.level >= 2 ? n.r * 2.4 : n.r) + 6, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // labels: hubs always, leaves fade in as you zoom (semantic zoom for detail)
  ctx.shadowBlur = 0; ctx.textAlign = "center"; ctx.textBaseline = "top";
  const leafA = clamp((cam.k - 0.75) / 0.4, 0, 1);
  const s = Math.max(1, 0.75 / cam.k); // hub titles stay readable when zoomed far out
  for (const n of e.ns) {
    const dim = h && !lit.has(n.id);
    if (n.level === 0) {
      ctx.globalAlpha = dim ? 0.2 : 1; ctx.fillStyle = "#F3F2EC"; ctx.font = `700 ${20 * s}px ${fonts.sans}`;
      ctx.fillText("augle", n.sx, n.sy + n.r * 1.3 + 8);
    } else if (n.level === 1) {
      const cl = CLUSTER[n.cluster];
      ctx.globalAlpha = dim ? 0.2 : 1;
      ctx.fillStyle = cl.accent; ctx.font = `500 ${10 * s}px ${fonts.mono}`; ctx.fillText(cl.num, n.sx, n.sy + n.r + 7 * s);
      ctx.fillStyle = "#F3F2EC"; ctx.font = `600 ${16 * s}px ${fonts.sans}`; ctx.fillText(n.label, n.sx, n.sy + n.r + 20 * s);
    } else {
      const a = lit.has(n.id) ? 1 : leafA * (dim ? 0.15 : 0.85);
      if (a < 0.02) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = n.level === 2 ? "#C9D2CC" : "#8E9992";
      ctx.font = `500 ${n.level === 2 ? 10.5 : 9.5}px ${fonts.sans}`;
      ctx.fillText(n.label, n.sx, n.sy + n.r * 2.4 + 5);
    }
  }
  ctx.globalAlpha = 1;
}

function selfCheck() {
  const g = buildGraph();
  for (let i = 0; i < 300; i++) tick(g.ns, g.es, Math.max(0.02, 0.977 ** i));
  const bad = g.ns.filter((n) => !Number.isFinite(n.x) || !Number.isFinite(n.y) || Math.hypot(n.x, n.y) > 3000);
  let overlaps = 0;
  for (const a of g.ns) for (const b of g.ns) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < a.r * 2.4 + b.r * 2.4) overlaps++;
  if (bad.length || overlaps) console.error("constellation self-check failed", { bad: bad.map((n) => n.id), overlaps });
  if (ITEMS.length < 25 || ITEMS.length > 40) console.error("constellation self-check: expected 25-40 sub-nodes, got", ITEMS.length);
}

/* ───────────── app ───────────── */

type SheetState = { at: ClusterId; focus?: string; leaving: boolean; n: number };
type Hud = { k: number; near: ClusterId | null; nearId: string | null };

const isCluster = (s: string): s is ClusterId => s in CLUSTER;

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eng = useRef<Engine | null>(null);
  const pending = useRef<{ focus?: string } | null>(null);
  const pushed = useRef(false);
  const legend = useRef<HTMLDetailsElement>(null);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [hud, setHud] = useState<Hud>({ k: 1, near: null, nearId: null });
  const [tip, setTip] = useState<{ x: number; y: number; id: string; cluster: ClusterId; level: number } | null>(null);

  // The URL hash is the source of truth for whether the page is open, so browser Back and deep links work.
  const sync = useCallback(() => {
    const id = location.hash.slice(1);
    const e = eng.current;
    if (isCluster(id)) {
      const p = pending.current;
      pending.current = null;
      if (e) {
        if (!e.pageOpen && !p) { const n = e.byId.get(id)!; e.tween = null; e.cam = at(e, n.x, n.y, OPEN_K); } // deep link: start inside that cluster
        e.armed = false; e.pageOpen = true; e.hover = null; e.follow = id; e.followP = 0;
      }
      setTip(null);
      setSheet((s) => ({ at: id, focus: p?.focus, leaving: false, n: (s?.n ?? 0) + 1 }));
    } else {
      pushed.current = false;
      setSheet((s) => (s ? { ...s, leaving: true } : s));
    }
  }, []);

  const navigate = useCallback((id: ClusterId, focus?: string) => {
    pending.current = { focus };
    if (location.hash.slice(1) === id) return sync();
    pushed.current = true;
    location.hash = id;
  }, [sync]);

  const close = useCallback(() => {
    if (pushed.current) history.back();
    else { history.replaceState(null, "", location.pathname + location.search); sync(); }
  }, [sync]);

  // Fly into a node; landing past the threshold scrolls its page into view.
  const dive = useCallback((n: N) => {
    const e = eng.current;
    if (!e) return;
    e.armed = false; // the dive opens the page itself; the zoom threshold must not open it again without the item
    flyTo(e, at(e, n.x, n.y, OPEN_K + 0.15), () => navigate(n.cluster, n.level >= 2 ? n.id : undefined));
  }, [navigate]);

  // The page has scrolled away: zoom back out from whatever part was being read.
  const finish = useCallback(() => {
    setSheet(null);
    const e = eng.current;
    if (!e) return;
    const n = e.byId.get(e.follow ?? "overview")!;
    e.pageOpen = false; e.armed = false; e.focus = null; e.follow = null;
    e.cooldown = performance.now() + 900; // no instant re-open while zooming out
    flyTo(e, n.level === 0 ? fitView(e) : at(e, n.x, n.y, 1.2));
    canvasRef.current?.focus();
  }, []);

  // Scrolling the page moves the camera through the constellation behind the glass.
  const onSection = useCallback((id: ClusterId, p: number) => {
    const e = eng.current;
    if (e) { e.follow = id; e.followP = p; }
    if (location.hash.slice(1) !== id) history.replaceState(null, "", `#${id}`);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const cs = getComputedStyle(document.documentElement);
    const fonts = { sans: cs.getPropertyValue("--f-sans").trim() || "system-ui", mono: cs.getPropertyValue("--f-mono").trim() || "monospace" };
    const g = buildGraph();
    for (let i = 0; i < 200; i++) tick(g.ns, g.es, 1); // pre-settle so the first frame isn't a burst
    const logo = new window.Image();
    logo.src = asset("03");
    const e: Engine = {
      ...g, cam: { x: 0, y: 0, k: 1 }, alpha: 0.6, W: innerWidth, H: innerHeight, dpr: 1, tween: null,
      armed: true, cooldown: 0, pageOpen: false, follow: null, followP: 0,
      hover: null, near: null, focus: null, drag: null, logo,
      reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
    eng.current = e;
    if (legend.current && matchMedia("(max-width: 760px)").matches) legend.current.open = false; // keep the map visible on phones
    if (process.env.NODE_ENV !== "production") selfCheck();

    const resize = () => {
      e.W = innerWidth; e.H = innerHeight; e.dpr = devicePixelRatio || 1;
      canvas.width = e.W * e.dpr; canvas.height = e.H * e.dpr;
    };
    resize();
    e.cam = fitView(e);

    let raf = 0;
    let last = performance.now();
    let shown: Hud = { k: 0, near: null, nearId: null };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, t - last);
      last = t;
      if (e.alpha > 0.004) { tick(e.ns, e.es, e.alpha); e.alpha *= 0.985; }
      if (e.tween) {
        const tw = e.tween, p = tw.dur ? clamp((t - tw.t0) / tw.dur, 0, 1) : 1, q = ease(p);
        e.cam = { k: tw.from.k + (tw.to.k - tw.from.k) * q, x: tw.from.x + (tw.to.x - tw.from.x) * q, y: tw.from.y + (tw.to.y - tw.from.y) * q };
        if (p >= 1) { e.tween = null; tw.done?.(); }
      } else if (e.pageOpen && e.follow) {
        // glide behind the glass to the part being read, drifting a little as it scrolls past
        const hub = e.byId.get(e.follow)!;
        const to = hub.level === 0 ? fitView(e) : at(e, hub.x, hub.y + (e.followP - 0.5) * 260, PAGE_K);
        const s = e.reduce ? 1 : 1 - Math.exp(-dt / 650);
        e.cam = { k: e.cam.k + (to.k - e.cam.k) * s, x: e.cam.x + (to.x - e.cam.x) * s, y: e.cam.y + (to.y - e.cam.y) * s };
      }

      if (!e.pageOpen) {
        // Semantic zoom: what is under the cursor (or the view centre) and how deep are we?
        const [fx, fy] = e.focus ?? [e.W / 2, e.H / 2];
        const wx = (fx - e.cam.x) / e.cam.k, wy = (fy - e.cam.y) / e.cam.k;
        let near: N | null = null, nd = Infinity;
        for (const n of e.ns) { const d = Math.hypot(n.sx - wx, n.sy - wy); if (d < nd) { nd = d; near = n; } }
        e.near = near && nd * e.cam.k < 240 ? near : null;
        if (!e.tween) {
          if (!e.armed && e.cam.k < REARM_K && t > e.cooldown) e.armed = true;
          if (e.armed && e.near && e.cam.k >= OPEN_K) {
            e.armed = false;
            navigate(e.near.cluster, e.near.level >= 2 ? e.near.id : undefined);
          }
        }
        const next: Hud = { k: Math.round(e.cam.k * 100) / 100, near: e.near?.cluster ?? null, nearId: e.near?.id ?? null };
        if (next.k !== shown.k || next.near !== shown.near || next.nearId !== shown.nearId) { shown = next; setHud(next); }
      }

      draw(ctx, e, t, fonts);
      canvas.style.backgroundSize = `${28 * e.cam.k}px ${28 * e.cam.k}px`;
      canvas.style.backgroundPosition = `${e.cam.x}px ${e.cam.y}px`;
    };
    raf = requestAnimationFrame(frame);

    const onWheel = (ev: WheelEvent) => {
      const dy = ev.deltaY * (ev.deltaMode === 1 ? 16 : 1);
      if (e.pageOpen) {
        // pinch-out (ctrl+wheel) on the page zooms back out to the graph; plain wheel scrolls the page
        if (ev.ctrlKey) { ev.preventDefault(); if (dy > 4) close(); }
        return;
      }
      ev.preventDefault();
      e.focus = [ev.clientX, ev.clientY];
      zoomAt(e, ev.clientX, ev.clientY, Math.exp(-dy * (ev.ctrlKey ? 0.01 : 0.0015)));
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape" && e.pageOpen) return close();
      if (e.pageOpen || (ev.target as HTMLElement).closest?.("input,textarea")) return;
      if (ev.key === "+" || ev.key === "=") { e.focus = null; zoomAt(e, e.W / 2, e.H / 2, 1.25); }
      if (ev.key === "-") { e.focus = null; zoomAt(e, e.W / 2, e.H / 2, 0.8); }
      if (ev.key === "0") { e.focus = null; flyTo(e, fitView(e)); }
    };
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    addEventListener("resize", resize);
    addEventListener("hashchange", sync);
    if (location.hash) requestAnimationFrame(sync); // deep link straight to a part of the page
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
      removeEventListener("resize", resize);
      removeEventListener("hashchange", sync);
    };
  }, [sync, navigate, close]);

  /* pointer: drag background to pan, hover for detail, click to dive */
  const onPointerDown = (ev: RPointerEvent) => {
    const e = eng.current!;
    e.tween = null;
    e.drag = { x: ev.clientX, y: ev.clientY, cx: e.cam.x, cy: e.cam.y, moved: false };
    canvasRef.current!.setPointerCapture(ev.pointerId);
  };
  const onPointerMove = (ev: RPointerEvent) => {
    const e = eng.current!;
    if (e.drag) {
      const dx = ev.clientX - e.drag.x, dy = ev.clientY - e.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) e.drag.moved = true;
      if (e.drag.moved) { e.cam.x = e.drag.cx + dx; e.cam.y = e.drag.cy + dy; setTip(null); return; }
    }
    const n = nodeAt(e, ev.clientX, ev.clientY);
    e.hover = n;
    canvasRef.current!.classList.toggle("is-hover", !!n);
    setTip(n ? { x: ev.clientX, y: ev.clientY, id: n.id, cluster: n.cluster, level: n.level } : null);
  };
  const onPointerUp = (ev: RPointerEvent) => {
    const e = eng.current!;
    const n = e.drag && !e.drag.moved ? nodeAt(e, ev.clientX, ev.clientY) : null; // hit-test here so touch taps work
    if (n) dive(n);
    e.drag = null;
  };

  const zoomBtn = (f: number) => { const e = eng.current!; e.focus = null; zoomAt(e, e.W / 2, e.H / 2, f); };
  const jump = (id: ClusterId) => { const e = eng.current!, n = e.byId.get(id)!; e.focus = null; flyTo(e, id === "overview" ? fitView(e) : at(e, n.x, n.y, 1.5)); };
  const openNear = () => { const e = eng.current!; if (e.near) dive(e.near); };

  const nc = hud.near ? CLUSTER[hud.near] : null;
  const nearItem = hud.nearId ? ITEM[hud.nearId] : undefined;
  const progress = clamp((hud.k - 1) / (OPEN_K - 1), 0, 1);

  return (
    <div className="cx">
      <canvas
        ref={canvasRef}
        className="cx-canvas"
        tabIndex={0}
        role="img"
        aria-label="Constellation map of the Augle AI site. Overview at the centre, linked to Vision, Robotics, Quality, Deployment, Services and Company. Use the section buttons to open the page."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => { if (eng.current) eng.current.hover = null; setTip(null); }}
      />

      <div className="hud" inert={!!sheet}>
        <header className="hud-top">
          <a className="brand" href="#overview" onClick={(ev) => { ev.preventDefault(); navigate("overview"); }}>
            <Image src={asset("03")} alt="" width={26} height={24} /> augle <small className="mono">CONSTELLATION</small>
          </a>
          <nav className="jump" aria-label="Jump to a section">
            {CLUSTERS.map((c) => (
              <button key={c.id} className="btn" style={{ "--accent": c.accent } as CSSProperties} aria-current={hud.near === c.id} onClick={() => jump(c.id)}>
                <span className="mono">{c.num}</span>{c.title}
              </button>
            ))}
            <button className="btn" onClick={() => { const e = eng.current!; e.focus = null; flyTo(e, fitView(e)); }}>Reset view</button>
          </nav>
        </header>

        <details ref={legend} className="legend panel" open>
          <summary>How to explore</summary>
          <ul>
            <li><kbd>Drag</kbd> to pan the map</li>
            <li><kbd>Scroll</kbd> or <kbd>pinch</kbd> to zoom toward the cursor</li>
            <li>Zoom past <b>{OPEN_K}×</b> on a cluster, or click a node, to scroll into its page</li>
            <li><kbd>Esc</kbd>, <kbd>Back</kbd> or pinch out to return</li>
          </ul>
        </details>

        <div className="dock">
          <div className="zoom panel" role="group" aria-label="Zoom">
            <button onClick={() => zoomBtn(1.25)} aria-label="Zoom in">+</button>
            <output className="mono" aria-live="off">{hud.k.toFixed(2)}×</output>
            <button onClick={() => zoomBtn(0.8)} aria-label="Zoom out">−</button>
          </div>
          <div className="approach panel" style={{ "--accent": nc?.accent ?? "#5B665F", "--p": nc ? progress : 0 } as CSSProperties}>
            {nc ? (
              <>
                <span className="mono label">{nc.num} · {nc.title.toUpperCase()}{nearItem ? ` / ${nearItem.label}` : ""}</span>
                <p>{nearItem?.text ?? nc.blurb}</p>
                <div className="bar"><i /></div>
                <div className="row-between">
                  <span className="mono hint">{progress >= 1 ? "OPENING" : `ZOOM TO ${OPEN_K}× TO OPEN`}</span>
                  <button className="btn" onClick={openNear}>Zoom to open ↗</button>
                </div>
              </>
            ) : (
              <>
                <span className="mono label">NO CLUSTER IN FOCUS</span>
                <p>Move toward a glowing cluster to preview its page.</p>
              </>
            )}
          </div>
        </div>
      </div>

      {tip && !sheet && (
        <div className="tip panel" style={{ left: tip.x, top: tip.y, "--accent": CLUSTER[tip.cluster].accent } as CSSProperties}>
          <span className="mono label">{CLUSTER[tip.cluster].num} · {CLUSTER[tip.cluster].title.toUpperCase()}</span>
          <b>{tip.level === 0 ? "Everything Augle can see." : ITEM[tip.id]?.label ?? CLUSTER[tip.cluster].title}</b>
          <p>{ITEM[tip.id]?.text ?? CLUSTER[tip.cluster].blurb}</p>
          <span className="mono hint">CLICK TO ZOOM IN</span>
        </div>
      )}

      {sheet && <Sheet state={sheet} onClose={close} onLeft={finish} onSection={onSection} />}
    </div>
  );
}

/* ───────────── the page: every part of the site on one glass sheet over the live graph ───────────── */

const BAR = 92; // sticky bar height plus a gap, so a section lands just below it

function scrollToEl(root: HTMLElement, el: Element | null, center: boolean, smooth: boolean) {
  if (!el) return;
  // measured against the sheet itself, so it holds while the sheet is still sliding in
  const r = el.getBoundingClientRect(), top0 = root.getBoundingClientRect().top;
  const top = root.scrollTop + r.top - top0 - (center ? (root.clientHeight - r.height) / 2 : BAR);
  root.scrollTo({ top, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
}
const targetOf = (root: HTMLElement, id: ClusterId, focus?: string) =>
  (focus && root.querySelector(`[data-item="${focus}"]`)) || root.querySelector(`#sec-${id}`);

const Sheet = memo(function Sheet({ state, onClose, onLeft, onSection }: {
  state: SheetState; onClose: () => void; onLeft: () => void; onSection: (id: ClusterId, p: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const spawned = useRef(false);
  const ticking = useRef(false);
  const [inView, setInView] = useState<ClusterId>(state.at);

  const go = useCallback((id: ClusterId, focus?: string) => {
    const root = ref.current;
    if (root) scrollToEl(root, targetOf(root, id, focus), !!focus, true);
  }, []);

  // Land on the requested part: instantly while the sheet is still below the screen, smoothly once it's up.
  useLayoutEffect(() => {
    const root = ref.current!;
    if (spawned.current) return scrollToEl(root, targetOf(root, state.at, state.focus), !!state.focus, true);
    scrollToEl(root, root.querySelector(`#sec-${state.at}`), false, false);
    back.current?.focus({ preventScroll: true });
  }, [state.at, state.focus, state.n]);

  // Panels fade and rise into place as they scroll into view.
  useEffect(() => {
    const root = ref.current!;
    const io = new IntersectionObserver((entries) => {
      for (const x of entries) if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
    }, { root, threshold: 0.08 });
    root.querySelectorAll(".rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const onScroll = () => {
    if (ticking.current || state.leaving) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      const root = ref.current;
      if (!root) return;
      const max = root.scrollHeight - root.clientHeight;
      progress.current?.style.setProperty("transform", `scaleX(${max > 0 ? root.scrollTop / max : 0})`);
      const top0 = root.getBoundingClientRect().top, mid = root.clientHeight * 0.4;
      let id: ClusterId = "overview", p = 0;
      for (const s of root.querySelectorAll<HTMLElement>("[data-section]")) {
        const r = s.getBoundingClientRect(), y = r.top - top0;
        if (y <= mid) { id = s.dataset.section as ClusterId; p = clamp((mid - y) / r.height, 0, 1); }
      }
      onSection(id, p);
      setInView(id);
    });
  };

  return (
    <>
      <div className={`veil${state.leaving ? " leaving" : ""}`} aria-hidden="true" />
      <div
        ref={ref}
        className={`sheet${state.leaving ? " leaving" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Augle AI"
        onScroll={onScroll}
        onAnimationEnd={(ev) => {
          if (ev.target !== ev.currentTarget) return;
          if (state.leaving) return onLeft();
          spawned.current = true;
          if (state.focus) go(state.at, state.focus); // then keep scrolling down to the exact item
        }}
      >
        <div className="sheet-bar glass" style={{ "--accent": CLUSTER[inView].accent } as CSSProperties}>
          <button ref={back} className="back" onClick={onClose}>← Back to graph</button>
          <nav className="sheet-nav" aria-label="Sections">
            {CLUSTERS.map((c) => (
              <button key={c.id} style={{ "--accent": c.accent } as CSSProperties} aria-current={inView === c.id} onClick={() => go(c.id)}>
                <span className="mono">{c.num}</span>{c.title}
              </button>
            ))}
          </nav>
          <button className="pill" onClick={() => go("overview", "contact")}>Book a demo</button>
          <span className="sheet-progress" ref={progress} aria-hidden="true" />
        </div>

        {CLUSTERS.map((c) => {
          const Layout = LAYOUTS[c.id];
          return (
            <section key={c.id} id={`sec-${c.id}`} data-section={c.id} className="sec" style={{ "--accent": c.accent } as CSSProperties} aria-labelledby={`h-${c.id}`}>
              {c.id !== "overview" && <Head c={c} />}
              <Layout c={c} focus={state.focus} go={go} />
            </section>
          );
        })}
        <section id="sec-contact" data-section="overview" className="sec" style={{ "--accent": "#3FE07D" } as CSSProperties} aria-labelledby="h-contact">
          <Cta />
        </section>

        <footer className="sheet-foot">
          <ul className="socials">
            {CONTACTS.map((x) => (
              <li key={x.label}>
                <a href={x.href} aria-label={x.label} {...(x.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                  <Image src={asset(x.line)} alt="" width={26} height={26} />
                </a>
              </li>
            ))}
          </ul>
          <span>© 2026 Augle AI. All rights reserved.</span>
          <span>Made in India</span>
          <button className="lnk" onClick={onClose}>Back to graph ↑</button>
        </footer>
      </div>
    </>
  );
});

/* ───────────── one layout per part of the site ───────────── */

type LP = { c: Cluster; focus?: string; go: (id: ClusterId, focus?: string) => void };

// Marks an element as an item so a click on that node lands on it.
const mark = (id: string, focus?: string) => ({ "data-item": id, "data-focus": id === focus ? "" : undefined });
const stagger = (i: number) => ({ "--d": Math.min(i, 4) }) as CSSProperties;

function Photo({ id, sizes, className = "", caption = true, fit = false, inline = false }: {
  id: PicId; sizes: string; className?: string; caption?: boolean; fit?: boolean; inline?: boolean;
}) {
  const p: Pic = PICS[id];
  const Frame = inline ? "span" : "figure";
  return (
    <Frame className={`ph ${className}`} style={fit ? { aspectRatio: `${p.w} / ${p.h}` } : undefined}>
      <Image src={asset(id)} alt={p.alt} fill sizes={sizes} />
      {caption && !inline && p.caption && <figcaption className="mono">{p.caption}</figcaption>}
    </Frame>
  );
}

function Head({ c }: { c: Cluster }) {
  return (
    <header className={`sec-head glass rv${c.cover ? "" : " plain"}`}>
      <div className="stack">
        <span className="serif num">{c.num}</span>
        <h2 id={`h-${c.id}`}>{c.title}</h2>
        <p>{c.blurb}</p>
      </div>
      {c.cover && <Photo id={c.cover} className="cover" sizes="(max-width: 900px) 100vw, 600px" />}
    </header>
  );
}

function HeroVideo() {
  const v = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) v.current?.pause();
  }, []);
  return (
    <figure className="video">
      <video
        ref={v}
        src={VIDEO}
        poster={asset("01")}
        autoPlay
        muted
        loop
        playsInline
        aria-label="An Augle system at work in a workshop"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <span className="video-grid" style={{ backgroundImage: `url(${asset("02")})` }} aria-hidden="true" />
      <button className="video-btn" onClick={() => (v.current!.paused ? v.current!.play() : v.current!.pause())} aria-label={playing ? "Pause video" : "Play video"}>
        {playing ? "❚❚" : "▶"}
      </button>
    </figure>
  );
}

function Overview({ go }: LP) {
  return (
    <>
      <header className="hero glass rv">
        <div className="stack">
          <span className="mono kicker">COMPUTER VISION FOR INDUSTRIAL AUTOMATION</span>
          <h2 id="h-overview" className="hero-h">Everything Augle <span className="serif">can see.</span></h2>
          <p>{CLUSTER.overview.blurb}</p>
          <div className="tags serif"><span>2D + 3D vision</span><span>24×7 on the line</span><span>Scoping to support</span></div>
        </div>
        <HeroVideo />
      </header>

      <section className="why glass rv" aria-label="What it is and what it could be">
        <Photo id="04" className="why-bg" caption={false} sizes="(max-width: 900px) 100vw, 1240px" />
        <Photo id="05" fit sizes="(max-width: 900px) 100vw, 480px" />
        <Photo id="06" fit sizes="(max-width: 900px) 100vw, 480px" />
      </section>

      <div className="aspects">
        {ASPECTS.map(([id, title], i) => (
          <figure key={id} className="aspect glass rv" style={stagger(i)}>
            <Photo id={id} inline sizes="(max-width: 900px) 100vw, 400px" />
            <figcaption className="serif">{title}</figcaption>
          </figure>
        ))}
      </div>

      <nav className="toc" aria-label="Contents">
        {CLUSTERS.slice(1).map((k, i) => (
          <button key={k.id} className="toc-tile glass rv" style={{ ...stagger(i % 3), "--accent": k.accent } as CSSProperties} onClick={() => go(k.id)}>
            <Photo id={k.thumb} inline sizes="(max-width: 900px) 100vw, 400px" />
            <span className="mono">{k.num}</span>
            <span className="t">{k.title}</span>
            <small>{k.blurb}</small>
          </button>
        ))}
      </nav>
    </>
  );
}

function Vision({ c, focus }: LP) {
  return (
    <div className="rows">
      {kids(c.id).map((it, i) => {
        const pics = [...(it.imgs ?? []), ...kids(it.id).flatMap((k) => k.imgs ?? [])];
        return (
          <article key={it.id} className="row glass rv" style={stagger(i)} {...mark(it.id, focus)}>
            <div className="stack">
              <span className="mono idx">{c.num}.{i + 1}</span>
              <h3>{it.label}</h3>
              <p>{it.text}</p>
              <ul className="defs">
                {kids(it.id).map((k) => <li key={k.id} {...mark(k.id, focus)}><b>{k.label}</b><span>{k.text}</span></li>)}
              </ul>
            </div>
            <div className="gallery">
              {pics.map((p) => <Photo key={p} id={p} fit sizes="(max-width: 900px) 100vw, 640px" />)}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Robotics({ c, focus }: LP) {
  return (
    <div className="cells">
      {kids(c.id).map((it, i) => (
        <article key={it.id} className="cell glass rv" style={stagger(i)} {...mark(it.id, focus)}>
          <div className="cell-media">
            {it.imgs?.[0] && <Photo id={it.imgs[0]} sizes="(max-width: 900px) 100vw, 420px" />}
            {it.imgs?.[1] && <Photo id={it.imgs[1]} className="inset" caption={false} sizes="160px" />}
          </div>
          <span className="mono idx">{c.num}.{i + 1}</span>
          <h3>{it.label}</h3>
          <p>{it.text}</p>
          {kids(it.id).map((k) => <p key={k.id} className="note" {...mark(k.id, focus)}><span className="mono">{k.tag}</span> {k.text}</p>)}
        </article>
      ))}
    </div>
  );
}

function Quality({ c, focus }: LP) {
  return (
    <div className="qgroups">
      {kids(c.id).map((it, i) => (
        <section key={it.id} className="qgroup glass rv" style={stagger(i)} {...mark(it.id, focus)}>
          <header>
            <div className="stack">
              <span className="mono idx">{c.num}.{i + 1}</span>
              <h3>{it.label}</h3>
              <p>{it.text}</p>
            </div>
            {it.imgs?.[0] && <Photo id={it.imgs[0]} sizes="(max-width: 900px) 100vw, 480px" />}
          </header>
          <ul className="checks">
            {kids(it.id).map((k) => (
              <li key={k.id} {...mark(k.id, focus)}>
                <div className="stack">
                  <b>{k.label}</b>
                  <span>{k.text}</span>
                  {k.tag && <span className="tag mono">{k.tag}</span>}
                </div>
                {k.imgs?.[0] && <Photo id={k.imgs[0]} fit sizes="(max-width: 900px) 100vw, 420px" />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Deployment({ c, focus }: LP) {
  const steps = kids(c.id);
  return (
    <ol className="flow">
      {steps.map((it, i) => (
        <li key={it.id} className={`glass rv${i === steps.length - 1 ? " go" : ""}`} style={stagger(i)} {...mark(it.id, focus)}>
          <span className="mono">STEP {i + 1}</span>
          <span className="serif big">{it.label}</span>
          <p>{it.text}</p>
          {kids(it.id).length > 0 && (
            <ul className="chips">{kids(it.id).map((k) => <li key={k.id} {...mark(k.id, focus)}>{k.label}</li>)}</ul>
          )}
        </li>
      ))}
    </ol>
  );
}

function Services({ c, focus }: LP) {
  return (
    <ol className="steps">
      {kids(c.id).map((it, i) => (
        <li key={it.id} className="step glass rv" style={stagger(i % 4)} {...mark(it.id, focus)}>
          {it.imgs?.[0] && <Photo id={it.imgs[0]} caption={false} sizes="(max-width: 900px) 50vw, 300px" />}
          <span className="mono">{String(i + 1).padStart(2, "0")}</span>
          <span className="t">{it.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Company({ focus }: LP) {
  const founder = ITEM["c-founder"];
  const awards = ["c-eureka", "c-ntust", "c-incubate"].map((id) => ITEM[id]);
  return (
    <div className="company">
      <div className="founder glass rv" {...mark(founder.id, focus)}>
        <Photo id="32" className="portrait" caption={false} sizes="(max-width: 900px) 100vw, 340px" />
        <div className="stack">
          <p className="serif quote">Built by people who’ve worked on machines, not just models.</p>
          <span><b>{founder.label}</b><br /><span className="muted">{founder.text}</span></span>
          <Photo id="33" className="event" sizes="(max-width: 900px) 100vw, 460px" />
        </div>
      </div>
      <div className="awards">
        {awards.map((a, i) => (
          <article key={a.id} className="award glass rv" style={stagger(i)} {...mark(a.id, focus)}>
            {a.imgs?.[0] && <Photo id={a.imgs[0]} caption={false} sizes="(max-width: 900px) 100vw, 400px" />}
            <span className="serif">{a.label}<sup className="mono">{i + 1}</sup></span>
            <span className="muted">{a.text}</span>
          </article>
        ))}
      </div>
      <div className="notes glass rv">
        <b>Notes</b>
        {awards.map((a, i) => <span key={a.id}>{i + 1}. {a.tag}</span>)}
      </div>
      <p className="place glass rv serif" {...mark("c-mumbai", focus)}>{ITEM["c-mumbai"].text}</p>
    </div>
  );
}

function Cta() {
  // No backend yet: the form hands the message to the visitor's mail app, addressed to Augle.
  const send = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const name = `${f.get("first") ?? ""} ${f.get("last") ?? ""}`.trim();
    const body = `${f.get("message") ?? ""}\n\n${name}\n${f.get("email") ?? ""}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Website enquiry${name ? ` from ${name}` : ""}`)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <div className="cta glass rv" data-item="contact">
      <Photo id="40" className="cta-bg" caption={false} sizes="(max-width: 900px) 100vw, 1240px" />
      <h2 id="h-contact">Give your line a pair of <span className="serif">eyes.</span></h2>
      <p>Tell us the process. We’ll scope it, build it and keep it running.</p>
      <button className="pill pill-g" onClick={() => document.getElementById("cf-first")?.focus()}>Book a consultation</button>

      <div className="touch">
        <div className="stack">
          <h3 className="touch-h">Get in <span className="serif">touch!</span></h3>
          <p>Want to know more on how AUGLE works, or perhaps book a demo session with us? Fill in your details below and we’ll get in touch with you ASAP.</p>
          <p className="reach-h">You can also reach out to us at:</p>
          <dl className="reach">
            <div><dt>Phone</dt><dd><a href={`tel:${PHONE.replace(/-/g, "")}`}>{PHONE}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          </dl>
          <ul className="contacts">
            {CONTACTS.map((x) => (
              <li key={x.label}>
                <a href={x.href} {...(x.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                  <Image src={asset(x.icon)} alt="" width={36} height={36} />{x.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <form className="cform" onSubmit={send}>
          <label>First Name<input id="cf-first" name="first" autoComplete="given-name" /></label>
          <label>Last Name<input name="last" autoComplete="family-name" /></label>
          <label className="wide">Email *<input name="email" type="email" required autoComplete="email" /></label>
          <label className="wide">Message<textarea name="message" rows={4} /></label>
          <button className="pill send" type="submit">Send</button>
        </form>
      </div>

      <iframe className="map" title="Map of the Augle AI office area in Mumbai" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}

const LAYOUTS: Record<ClusterId, (p: LP) => ReactNode> = {
  overview: Overview, vision: Vision, robotics: Robotics, quality: Quality, deployment: Deployment, services: Services, company: Company,
};

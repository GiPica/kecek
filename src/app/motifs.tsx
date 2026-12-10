import type { CSSProperties, ReactElement } from "react";

// Background motifs per dialect. Decorative only: the whole layer is aria-hidden.
// Kelantan: wau bulan (moon kite, from the Doop canvas), batik bunga raya, awan larat, pucuk rebung, leaves.
// Sarawak: kenyalang (rhinoceros hornbill), bunga terung (the Iban eggplant-flower rosette), paku pakis, leaves.

function Wau() {
  return (
    <svg viewBox="0 0 400 480" fill="currentColor">
      <path d="M200 6c6 18 14 28 30 36-14 4-22 12-24 28h-12c-2-16-10-24-24-28 16-8 24-18 30-36z" />
      <path d="M196 70h8v384h-8z" />
      <path
        fillRule="evenodd"
        d="M200 70C214 132 290 150 398 112 378 202 300 244 212 234L200 220 188 234C100 244 22 202 2 112 110 150 186 132 200 70zM130 140q11 13 0 26q-11-13 0-26zM130 176q11 13 0 26q-11-13 0-26zM99 171q13-11 26 0q-13 11-26 0zM135 171q13-11 26 0q-13 11-26 0zM270 140q11 13 0 26q-11-13 0-26zM270 176q11 13 0 26q-11-13 0-26zM239 171q13-11 26 0q-13 11-26 0zM275 171q13-11 26 0q-13 11-26 0zM44 150q30 6 40 36q-30-6-40-36zM356 150q-10 30-40 36q10-30 40-36z"
      />
      <path d="M188 232h24l12 66-24 22-24-22z" />
      <path fillRule="evenodd" d="M42 266C70 372 132 408 200 408s130-36 158-142c28 128-52 200-158 200S14 394 42 266z" />
    </svg>
  );
}

// Wings spread like the state emblem, facing left: long bill under an upturned casque, banded tail.
function Kenyalang() {
  return (
    <svg viewBox="20 -8 220 180" fill="currentColor">
      <g transform="translate(0 -18)">
        <path d="M98 50C88 38 70 34 56 32C52 22 44 14 34 14C34 24 40 36 48 44C64 50 82 56 98 61Z" />
        <path d="M94 62C78 60 58 64 34 86C58 78 78 74 98 74Z" />
        <path fillRule="evenodd" d="M90 62a16 16 0 1 0 32 0a16 16 0 1 0-32 0zM98 58a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0z" />
      </g>
      <path d="M108 54C122 56 136 66 144 80C154 96 152 116 140 126C130 132 114 130 106 116C100 104 102 90 104 80C104 68 104 60 108 54Z" />
      <path d="M120 100C100 86 70 74 22 76C34 82 42 86 48 92C38 94 30 98 22 104C38 104 50 104 60 108C52 112 46 118 40 124C64 120 90 114 116 116Z" />
      <path d="M134 80C150 56 178 30 228 16C220 26 214 34 212 42C222 40 230 40 238 42C226 50 216 56 206 60C214 62 222 64 228 68C204 74 176 84 146 100Z" />
      <path fillRule="evenodd" d="M116 124L98 166Q111 171 124 166Q137 171 150 166L134 124ZM105 146H143L146 154H102Z" />
    </svg>
  );
}

const PETAL =
  "M32 27C26.5 23.5 24.3 16.5 26.6 12.8Q29.6 11.2 32 6.8Q34.4 11.2 37.4 12.8C39.7 16.5 37.5 23.5 32 27Z";

function BungaRaya() {
  return (
    <svg viewBox="2 0 60 56" fill="currentColor">
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={PETAL} transform={`rotate(${a} 32 27)`} />
      ))}
    </svg>
  );
}

function BungaTerung() {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M32 26C28 20 28 11 32 4C36 11 36 20 32 26Z" transform={`rotate(${a} 32 32)`} />
      ))}
      <path fillRule="evenodd" d="M24 32a8 8 0 1 0 16 0a8 8 0 1 0-16 0zM28 32a4 4 0 1 0 8 0a4 4 0 1 0-8 0z" />
    </svg>
  );
}

function Daun() {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor">
      <path fillRule="evenodd" d="M8 56C10 30 26 10 56 8C54 36 36 54 8 56ZM12 52L50 14L51 15L13 53Z" />
    </svg>
  );
}

// Awan larat: the curling cloud-vine of Kelantan carving and batik.
function AwanLarat() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
      <path d="M6 58C14 40 30 34 40 38C50 42 50 56 40 56C32 56 32 46 38 46" />
      <path d="M28 36C24 22 32 10 46 8C56 8 60 18 52 22C46 24 42 18 46 16" />
      <path d="M22 44q-10-6-14-16q10 2 14 16z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PucukRebung() {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor">
      <path fillRule="evenodd" d="M32 2L54 62H10ZM32 18L44 54H20ZM32 30L38 48H26Z" />
    </svg>
  );
}

// Paku pakis: the uncurling fern frond, common in Sarawak motifs.
function PakuPakis() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
      <path d="M14 62C14 36 22 14 40 10C54 8 60 22 52 30C46 36 36 32 38 24C40 18 48 20 46 26" />
      <path d="M18 44l-10-6M20 32l-10-8M26 20l-8-10M17 52l-9-2" />
    </svg>
  );
}

// [shape, left %, top %, size px, resting rotation deg]
type Spot = [() => ReactElement, string, string, number, number];

const KEL_SPOTS: Spot[] = [
  [BungaRaya, "3%", "18%", 54, 10],
  [AwanLarat, "18%", "40%", 64, -10],
  [BungaRaya, "10%", "62%", 38, -20],
  [PucukRebung, "94%", "36%", 40, 0],
  [BungaRaya, "90%", "58%", 46, 30],
  [Daun, "74%", "74%", 44, 15],
  [BungaRaya, "6%", "88%", 30, 45],
  [Daun, "28%", "82%", 40, -40],
  [AwanLarat, "62%", "90%", 56, 20],
  [BungaRaya, "84%", "86%", 60, -10],
  [PucukRebung, "44%", "96%", 30, 0],
];

const SAR_SPOTS: Spot[] = [
  [BungaTerung, "4%", "22%", 50, 0],
  [PakuPakis, "17%", "42%", 60, 10],
  [BungaTerung, "11%", "66%", 36, 22],
  [Daun, "94%", "38%", 40, -20],
  [BungaTerung, "91%", "62%", 44, 10],
  [PakuPakis, "76%", "76%", 52, -15],
  [BungaTerung, "5%", "90%", 32, -15],
  [Daun, "30%", "84%", 38, 30],
  [PakuPakis, "60%", "92%", 46, 25],
  [BungaTerung, "86%", "88%", 56, 30],
  [Daun, "46%", "97%", 30, -10],
];

function Scatter({ spots }: { spots: Spot[] }) {
  return spots.map(([Shape, left, top, size, r], i) => (
    <div
      key={i}
      className="motif flower"
      style={{ left, top, width: size, "--r": `${r}deg`, "--i": i + 1 } as CSSProperties}
    >
      <Shape />
    </div>
  ));
}

type MotifDialect = "kelantan" | "sarawak";

export function Motifs({ dialect }: { dialect: MotifDialect }) {
  return (
    <div className="motifs" aria-hidden="true">
      <div className="motif-set" data-set="kelantan" data-on={dialect === "kelantan"}>
        <div className="motif hero wau" style={{ "--i": 0 } as CSSProperties}>
          <Wau />
        </div>
        <Scatter spots={KEL_SPOTS} />
      </div>
      <div className="motif-set" data-set="sarawak" data-on={dialect === "sarawak"}>
        <div className="motif hero kenyalang" style={{ "--i": 0 } as CSSProperties}>
          <Kenyalang />
        </div>
        <Scatter spots={SAR_SPOTS} />
      </div>
    </div>
  );
}

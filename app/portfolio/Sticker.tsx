import type { RoomPage } from "./room";
export function Sticker({
  type,
}: {
  type: RoomPage | "letter" | "wings" | "paper" | "cartwheel" | "trophy";
}) {
  return (
    <svg
      viewBox="0 0 80 72"
      fill="#fff0cb"
      stroke="#512747"
      strokeWidth="3.2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {type === "story" && (
        <g transform="rotate(-10 40 36)">
          <rect x="17" y="8" width="48" height="56" rx="6" fill="#e8698a" />
          <rect x="19" y="7" width="47" height="51" rx="5" />
          <rect x="18" y="5" width="47" height="49" rx="5" fill="#ff98b9" />
          <path d="M27 6V53M13 15H21M13 27H21M13 39H21M13 49H21" />
          <path d="M46 43C18 23 41 15 46 24C54 12 76 26 46 43" fill="#ffda60" />
          <path d="M51 55V67L57 63L61 66V55" fill="#80dbce" />
        </g>
      )}
      {type === "pc" && (
        <g>
          <path d="M21 47L13 61L67 61L59 47" fill="#f798b1" />
          <rect x="11" y="6" width="58" height="45" rx="9" fill="#ffa4c0" />
          <rect x="16" y="8" width="52" height="42" rx="7" />
          <rect x="22" y="14" width="39" height="25" rx="4" fill="#69487e" />
          <path
            d="M42 33C23 21 39 17 42 22C46 15 60 22 42 33"
            fill="#ff8abc"
            stroke="none"
          />
          <path d="M24 44H38M54 44H57M25 56H56M22 61H58" />
        </g>
      )}
      {type === "album" && (
        <g transform="rotate(8 40 36)">
          <path d="M11 27L12 15H22V23M48 28V14H61V27" fill="#ffde64" />
          <rect x="6" y="20" width="68" height="41" rx="8" fill="#67d4d3" />
          <path d="M7 34H73V48H7Z" fill="#fff8da" />
          <circle cx="39" cy="40" r="19" fill="#ff8a9c" />
          <circle cx="39" cy="40" r="13" fill="#565186" />
          <circle cx="43" cy="36" r="5" fill="white" stroke="none" />
          <path
            d="M63 7L65 13L73 15L66 18L63 25L60 18L54 15L61 13Z"
            fill="#ffe565"
            strokeWidth="2"
          />
        </g>
      )}
      {type === "music" && (
        <g transform="rotate(-9 40 36)">
          <rect x="4" y="14" width="72" height="46" rx="6" fill="#b392e5" />
          <rect x="11" y="19" width="58" height="28" rx="4" fill="#ffc960" />
          <path d="M12 27H68V39H12Z" fill="#ff85a1" stroke="none" />
          <rect x="19" y="29" width="42" height="14" rx="7" fill="#573461" />
          <circle cx="26" cy="36" r="5" stroke="none" />
          <circle cx="54" cy="36" r="5" stroke="none" />
          <path d="M17 60L21 52H59L63 60Z" fill="#fc9fc3" />
        </g>
      )}
      {type === "phone" && (
        <g transform="rotate(14 40 36)">
          <rect x="26" y="2" width="6" height="14" rx="3" fill="#86d9ce" />
          <rect x="21" y="9" width="38" height="59" rx="10" fill="#ff81ad" />
          <rect x="26" y="16" width="28" height="21" rx="4" fill="#abf3df" />
          <path
            d="M40 33C25 22 37 20 40 24C43 18 56 23 40 33"
            fill="#ff5993"
            strokeWidth="1.7"
          />
          <path d="M30 45H33M38 45H42M47 45H50M30 51H33M38 51H42M47 51H50M30 57H33M38 57H42M47 57H50" />
        </g>
      )}
      {type === "letter" && (
        <g>
          <rect x="8" y="15" width="64" height="46" rx="6" fill="#ffe7ae" />
          <path d="M9 58L40 30L71 58" fill="#fff1d3" />
          <path
            d="M9 19L40 44L71 19Q70 14 65 14H14Q10 14 9 19Z"
            fill="#fff9e7"
          />
          <path
            d="M40 51C18 35 34 27 40 34C46 25 63 35 40 51Z"
            fill="#ff578b"
          />
        </g>
      )}
      {type === "wings" && (
        <g>
          <path d="M37 46Q5 60 9 35Q0 28 3 16L38 33M43 46Q75 60 71 35Q80 28 77 16L42 33" />
          <path d="M40 60C-6 26 29 3 40 24C56 4 84 28 40 60Z" fill="#ff6792" />
          <path d="M29 26L31 24" stroke="#fff4ef" strokeWidth="5" />
        </g>
      )}
      {type === "sweater" && (
        <g transform="rotate(8 40 36)">
          <path
            d="M27 8Q40 18 53 8L66 15L77 47L63 54L57 35V64H23V35L17 54L3 47L14 15Z"
            fill="#78d8cc"
          />
          <path
            d="M27 8Q40 34 53 8M23 56H57M7 39L20 46M60 46L73 39"
            fill="none"
          />
          <path d="M40 48C14 32 36 23 40 33C45 23 66 32 40 48" fill="#ff83ac" />
        </g>
      )}
      {(type === "paper" || type === "fold") && (
        <g>
          <path
            d="M25 45L13 23L6 26L14 15L33 34L59 9L52 37L76 24L44 52Z"
            fill="#fcadae"
          />
          <path d="M28 42L20 9L50 40L37 62Z" />
          <path d="M20 9L37 62L28 42Z" fill="#f58aa4" />
        </g>
      )}
      {type === "cartwheel" && (
        <g transform="rotate(31 40 35)">
          <path
            d="M40 39V24L20 6M40 24L62 6M40 39L17 61M40 39L63 61"
            fill="none"
            strokeWidth="9"
          />
          <circle cx="40" cy="50" r="12" fill="#ffe159" />
          <path
            d="M35 54V53M45 54V53M35 47Q40 42 45 47"
            fill="none"
            strokeWidth="2"
          />
        </g>
      )}
      {(type === "trophy" || type === "hall") && (
        <g>
          <path
            d="M19 14H6Q5 36 32 38M61 14H74Q75 36 48 38"
            fill="none"
            strokeWidth="6"
          />
          <path
            d="M18 9H62Q62 39 44 44V54H54V61H26V54H36V44Q18 39 18 9Z"
            fill="#ffca3f"
          />
          <path
            d="M40 35C19 21 34 15 40 21C45 14 61 21 40 35Z"
            fill="#ff689f"
          />
          <rect x="17" y="57" width="46" height="9" rx="3" fill="#ba8ce0" />
        </g>
      )}
    </svg>
  );
}

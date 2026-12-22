import photos from "./Photos";
import React from "react";
export default function Product({ p,alt }) {
 const src=p.img || (p.id && photos[p.art]?.src);
  const id = React.useId().replace(/:/g, ""),
    g = "url(#" + id + ")";
  const i = p.art ?? 0;
  const leaf = (
    <g fill="#29674d">
      <path d="M0 0Q-42-4-37-37Q-5-36 0 0M0 0Q1-46 35-43Q40-7 0 0" />
      <path stroke="#9fbd74" strokeWidth="2" d="M0 8Q0-14 26-34M0 0L-28-29" />
    </g>
  );
  return (
    <div
      className="productArt"
      style={{
        background: [
          "#ebead9",
          "#dceadf",
          "#ecdcc5",
          "#eee5d5",
          "#e3eedb",
          "#f6dfca",
        ][i],
      }}
    >
      <svg viewBox="0 0 280 180" height="100%" width="100%">
        <defs>
          <linearGradient id={id} x2="1" y2=".35">
            <stop stopColor="#f8daa0" />
            <stop offset=".4" stopColor="#fff2cf" />
            <stop offset="1" stopColor="#c6a569" />
          </linearGradient>
        </defs>
        <ellipse
          cx="142"
          cy="156"
          rx="80"
          ry="8"
          fill="#39442f"
          opacity=".13"
        />
        {
          [
            <g transform="rotate(-7 140 90)">
              <path
                d="M114 78V43Q114 5 140 11Q166 11 166 44V78"
                stroke="#30664d"
                fill="none"
                strokeWidth="10"
              />
              <path d="M80 55H200L193 151H87Z" fill={g} />
              <path d="M84 124H196L193 151H87Z" fill="#24654c" />
              <path d="M89 62H193" stroke="#906d35" strokeDasharray="3 3" />
              <g transform="translate(140 111) scale(.78)">{leaf}</g>
            </g>,
            <g>
              <path
                d="M140 105Q142 59 96 42M140 105L154 46"
                fill="none"
                stroke="#30664d"
                strokeWidth="4"
              />
              <g transform="translate(145 82) scale(1.6)">{leaf}</g>
              <g transform="translate(134 57) rotate(-35)">{leaf}</g>
              <g transform="translate(158 72) rotate(40) scale(1.2)">{leaf}</g>
              <path d="M87 85H193L180 151Q140 165 100 151Z" fill={g} />
              <rect
                x="83"
                y="81"
                width="114"
                height="17"
                rx="6"
                fill="#fcf0d7"
              />
              {Array.from({ length: 30 }, (_, j) => (
                <circle
                  key={j}
                  cx={106 + ((j * 43) % 70)}
                  cy={99 + ((j * 21) % 53)}
                  r={(j % 3) + 1}
                  fill={j % 2 ? "#a96e41" : "#557258"}
                />
              ))}
            </g>,
            <g transform="rotate(14 140 90)">
              <rect
                x="89"
                y="27"
                width="105"
                height="133"
                rx="6"
                fill="#73553c"
              />
              <rect
                x="90"
                y="23"
                width="105"
                height="132"
                rx="6"
                fill="#fff6e2"
              />
              <rect
                x="86"
                y="18"
                width="106"
                height="132"
                rx="6"
                fill="#497c5d"
              />
              <circle cx="139" cy="76" r="33" fill="#ecf39e" />
              <g transform="translate(139 89) scale(.62)">{leaf}</g>
              <path d="M177 19V150" stroke="#dfbc72" strokeWidth="5" />
              {Array.from({ length: 10 }, (_, j) => (
                <rect
                  key={j}
                  x="80"
                  y={27 + 12 * j}
                  width="15"
                  height="5"
                  rx="2"
                  fill="#dcc187"
                />
              ))}
            </g>,
            <g transform="rotate(-8 140 98)">
              <rect
                x="51"
                y="49"
                width="178"
                height="99"
                rx="12"
                fill="#295547"
              />
              <rect x="51" y="76" width="178" height="52" fill="#af542e" />
              <path
                stroke="#f0c983"
                strokeWidth="5"
                d="M55 59H222M54 80H227M54 124H227"
              />
              {[0, 1, 2, 3, 4].map((j) => (
                <path
                  key={j}
                  transform={"translate(" + (72 + j * 34) + " 102)"}
                  d="M-16 0L0-16 16 0 0 16Z"
                  fill="#f9df96"
                  stroke="#403931"
                  strokeWidth="3"
                />
              ))}
            </g>,
            <g>
              <path
                d="M106 91Q99 4 142 13Q181 8 176 87"
                stroke="#956036"
                fill="none"
                strokeWidth="9"
              />
              <path d="M57 64H223L202 148Q140 167 78 148Z" fill={g} />
              {Array.from({ length: 10 }, (_, j) => (
                <path
                  key={j}
                  d={
                    "M" +
                    (60 + j * 2) +
                    " " +
                    (67 + j * 8) +
                    "q" +
                    (80 - 2 * j) +
                    " 23 " +
                    (160 - 4 * j) +
                    " 0"
                  }
                  stroke={j % 3 ? "#ac723a" : "#30664d"}
                  fill="none"
                  strokeWidth="6"
                  strokeDasharray="9 2"
                />
              ))}
            </g>,
            <g>
              {[-23, 2, 22].map((a, j) => (
                <g key={a} transform={"rotate(" + a + " 140 143)"}>
                  <rect
                    x="96"
                    y="31"
                    width="88"
                    height="114"
                    rx="4"
                    fill={["#739379", "#d59559", "#fff6dc"][j]}
                    stroke="#c19b5a"
                  />
                  <g transform="translate(139 98) scale(.8)">{leaf}</g>
                  <path d="M114 116H165" stroke="#be7649" strokeWidth="3" />
                </g>
              ))}
            </g>,
          ][i]
        }
      </svg>
      {src && (
        <img
          key={p.id} alt={alt||p.name}
          src={src}
          onError={(e) => (e.target.hidden = true)}
        />
      )}
    </div>
  );
}
export async function compress(file) {
  if (!file?.size) return "";
  if (file.size > 8e6) throw Error("Max 8 MB");
  const img = await createImageBitmap(file),
    c = document.createElement("canvas"),
    r = Math.min(1, 640 / Math.max(img.width, img.height));
  c.width = img.width * r;
  c.height = img.height * r;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  img.close();
  for (let q of [0.8, 0.55, 0.32]) {
    let s = c.toDataURL("image/webp", q);
    if (s.length < 145000 && s.startsWith("data:image/webp")) return s;
  }
  throw Error("Image too large");
}

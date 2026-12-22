import React from "react";
export default function Art({ busy }) {
  return (
    <svg viewBox="0 0 540 340" aria-hidden="true" className="art">
      <defs>
        {[
          ["wall", "#fff", "#b6d8ce"],
          ["side", "#39b688", "#02513f"],
          ["front", "#159a70", "#00533e"],
          ["gold", "#fff192", "#ffac13"],
          ["hill", "#81cda6", "#d5f4d0"],
        ].map(([id, a, b]) => (
          <linearGradient key={id} id={id} x2="0.4" y2="1">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <radialGradient id="port">
          <stop offset=".69" stopColor="#062f28" />
          <stop offset=".75" stopColor="#13251f" />
          <stop offset=".8" stopColor="#aaccc4" />
          <stop offset=".93" stopColor="white" />
          <stop offset="1" stopColor="#638f81" />
        </radialGradient>
      </defs>
      <circle cx="385" cy="121" r="93" fill="#fff6ac" />
      <path
        d="M0 280Q60 251 84 173T127 147L148 187Q180 70 214 121L300 208 396 167Q425 69 456 144L479 174Q514 68 559 112V350H0"
        fill="url(#hill)"
        opacity=".65"
      />
      <path d="M0 318Q120 174 252 246T550 185V360H0" fill="#76c09d" />
      <path d="M0 338Q160 241 342 278T550 219V350H0" fill="#329873" />
      <g fill="none" stroke="#286651" strokeWidth="3" strokeLinecap="round">
        <path d="M106 87q9-3 16 5 3-10 13-13M150 62q7-2 12 4 2-7 11-9M459 67q7-2 12 4 2-7 11-9" />
      </g>
      <ellipse cx="315" cy="317" rx="231" ry="36" fill="#bbe4af" />
      <ellipse
        cx="303"
        cy="307"
        rx="167"
        ry="16"
        fill="#30775b"
        opacity=".35"
      />
      {[145, 421].map((x) => (
        <g key={x} transform={"translate(" + x + " 299)"}>
          {[-67, -40, -13, 20, 51, 77].map((a, i) => (
            <path
              key={a}
              transform={
                "rotate(" + a + ") scale(" + (0.7 + (i % 3) * 0.19) + ")"
              }
              d="M0 0Q-52-57 0-108Q39-63 0 0"
              fill={["#107353", "#41a858", "#8ccf49"][i % 3]}
            />
          ))}
        </g>
      ))}
      <g transform="translate(202 32)">
        <path d="M151 0L210 23Q217 25 217 36V254L158 278Z" fill="url(#side)" />
        <rect width="166" height="278" rx="15" fill="url(#wall)" />
        <rect x="6" y="5" width="152" height="267" rx="12" fill="#fafefa" />
        <rect x="11" y="10" width="142" height="32" rx="8" fill="#056349" />
        <text
          x="82"
          y="32"
          fill="white"
          textAnchor="middle"
          fontWeight="800"
          fontSize="17"
        >
          EcoReturn
        </text>
        <circle cx="56" cy="94" r="38" fill="url(#port)" />
        <rect x="102" y="66" width="44" height="54" rx="5" fill="#163e38" />
        <rect x="106" y="71" width="36" height="38" rx="2" fill="#98f2cd" />
        <path
          d="M115 89l6 7 12-14"
          stroke="#006346"
          strokeWidth="4"
          fill="none"
        />
        <rect
          x="12"
          y="148"
          width="141"
          height="119"
          rx="8"
          fill="url(#front)"
        />
        <path
          d="M12 227Q86 262 153 185V258Q153 267 145 267H19Q12 267 12 258"
          fill="#0f7756"
        />
        <g
          transform="translate(82 203)"
          stroke="white"
          fill="none"
          strokeWidth="7"
          strokeLinejoin="round"
        >
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + ")"}
              d="M-18-7L-5-29Q0-37 5-29L17-9M3-11L17-9 21-23"
            />
          ))}
        </g>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={"M182 " + (204 + i * 7) + "l23 -7"}
            stroke="#034735"
            strokeWidth="3"
          />
        ))}
      </g>
      <g className={busy ? "moving" : ""}>
        <g transform="translate(117 197) rotate(-29)">
          <path
            d="M-8 0V15Q-24 26-21 35V95Q-21 104-12 104H12Q21 104 21 95V35Q24 26 8 15V0Z"
            fill="#c3f4ff"
            stroke="#fff"
            strokeWidth="3"
          />
          <rect x="-11" y="-4" width="22" height="13" rx="3" fill="#208ad1" />
          <path d="M-14 34V91" stroke="white" strokeWidth="5" />
          <path d="M-21 46h42v32h-42" fill="#37a6dd" />
          <path d="M0 51Q-14 69 0 71Q14 69 0 51" fill="white" />
        </g>
      </g>
      {[
        [415, 274, 34],
        [474, 198, 21],
        [159, 149, 19],
      ].map(([x, y, r]) => (
        <g key={x} transform={"translate(" + x + " " + y + ") rotate(14)"}>
          <circle cy="4" r={r} fill="#c97e13" />
          <circle r={r} fill="url(#gold)" stroke="#fff49c" strokeWidth="3" />
          <circle r={r * 0.78} fill="none" stroke="#e49915" strokeWidth="2" />
          <text
            y={r * 0.4}
            fontSize={r * 1.14}
            textAnchor="middle"
            fontWeight="900"
            fill="#ac6503"
          >
            ₭
          </text>
        </g>
      ))}
      {[
        [175, 91],
        [462, 127],
        [91, 198],
        [454, 255],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          d="M0-14Q1 0 11 0Q0 1 0 14Q-1 1-11 0Q-1-1 0-14"
          fill="white"
        />
      ))}
    </svg>
  );
}

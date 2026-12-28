import { useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import ArrowIcon from "../components/ArrowIcon";
import usePageReveal from "../hooks/usePageReveal";
import "./About.css";

const LINES = {
  pm: {
    id: "pm",
    name: "Product & AI",
    cssVar: "var(--transit-pm)",
    span: "2023 to Present",
    subtitle: "4 stops across Canada, from 0 to 1 launches to enterprise scale",
    summary:
      "Shipping AI products from early prototypes and capstone roadmaps to enterprise decision intelligence releases.",
  },
  ds: {
    id: "ds",
    name: "Design & Research",
    cssVar: "var(--transit-ds)",
    span: "2018 to 2026",
    subtitle: "6 stops across Vancouver, San Diego, Singapore, and Toronto",
    summary:
      "Building visual craft, user research, and end to end product design across editorial, FinTech, and digital health SaaS.",
  },
  ed: {
    id: "ed",
    name: "Education",
    cssVar: "var(--transit-ed)",
    span: "2020 to 2027",
    subtitle: "3 universities across Canada and Singapore",
    summary:
      "Interdisciplinary training in HCI, interaction design, and business at Waterloo and NTU, continuing with a Master of Digital Media at UBC.",
  },
};

const STATIONS = [
  // Product & AI Line
  {
    id: "bg",
    order: 6,
    lines: ["pm", "ds"],
    mapLines: ["Blue Guardian"],
    fullTitle: "Blue Guardian",
    subtitle: "Founding Product Designer · Generative AI",
    meta: "London, ON · Nov 2023 to Jun 2024",
    desc: "Designed and launched a 0 to 1 generative AI wellness chatbot from blank canvas through engineering handoff and pre launch QA.",
    x: 590,
    y: 136,
    interchangeToY: 192,
    labelPos: "top",
    type: "interchange",
    links: [],
  },
  {
    id: "sunlife",
    order: 7,
    lines: ["pm"],
    mapLines: ["Sun Life"],
    fullTitle: "Sun Life",
    subtitle: "Product Manager, Capstone · Financial Services",
    meta: "Waterloo, ON · Jan to Apr 2024",
    desc: "First dedicated product management mandate with a major Canadian financial institution, focused on scoping, roadmapping, and stakeholder alignment.",
    x: 672,
    y: 108,
    labelPos: "top",
    type: "regular",
    links: [],
  },
  {
    id: "accenture",
    order: 10,
    lines: ["pm", "ds"],
    mapLines: ["Accenture"],
    fullTitle: "Accenture · Wildlight AI",
    subtitle: "Sole Product Manager · 0 to 1 AI Launch",
    meta: "Vancouver, BC · Jan to Apr 2026",
    desc: "Led a 6 person cross functional team to ship Wildlight AI in three months, featured live at Web Summit Vancouver 2026.",
    x: 845,
    y: 86,
    interchangeToY: 156,
    labelPos: "top",
    type: "interchange",
    links: [{ label: "Web Summit Vancouver '26", href: "https://vancouver.websummit.com/" }],
  },
  {
    id: "ibm",
    order: 11,
    lines: ["pm"],
    mapLines: ["IBM"],
    fullTitle: "IBM · Decision Intelligence",
    subtitle: "Product Manager · Agentic AI & Business Automation",
    meta: "Markham, ON · May 2026 to Present",
    desc: "Building enterprise AI decision tools featured in IBM's October 2026 release and IDC MarketScape Leader recognition, plus a weekly AI meeting workspace.",
    x: 945,
    y: 86,
    labelPos: "top",
    type: "current",
    links: [
      { label: "Oct '26 Release", href: "https://www.ibm.com/products/decision-intelligence" },
      { label: "IDC MarketScape Leader", href: "https://www.ibm.com/products/decision-intelligence" },
    ],
  },
  {
    id: "future",
    order: 12,
    lines: ["pm"],
    mapLines: [],
    fullTitle: "What comes next",
    subtitle: "Still unfolding",
    meta: "Open to conversations",
    desc: "Currently on leave from UBC while building at IBM. Always happy to connect about AI product roles, design, or interesting problems.",
    x: 1040,
    y: 58,
    labelPos: "none",
    type: "spark",
    links: [
      { label: "Email for Resume", href: "mailto:lyuchristal@gmail.com" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/lyuchristal" },
    ],
  },

  // Design & Research Line
  {
    id: "kavyar",
    order: 1,
    lines: ["ds"],
    mapLines: ["KAVYAR"],
    fullTitle: "KAVYAR",
    subtitle: "Published Editorial Photographer · Nearly 5 Years",
    meta: "Vancouver, BC · Sep 2018 to May 2023",
    desc: "Editorial photography published in international magazines including Marika Magazine (118k) and Shuba Magazine (106k).",
    x: 225,
    y: 229,
    labelPos: "top",
    type: "regular",
    links: [],
  },
  {
    id: "mybalto",
    order: 4,
    lines: ["ds"],
    mapLines: ["myBalto"],
    fullTitle: "The myBalto Foundation",
    subtitle: "Product Designer · Pet & Veterinary FinTech",
    meta: "San Diego, CA · May to Jul 2023",
    desc: "Designed consumer financial workflows and digital care tools at a California pet and veterinary FinTech startup.",
    x: 438,
    y: 229,
    labelPos: "top",
    type: "regular",
    links: [],
  },
  {
    id: "nus",
    order: 5,
    lines: ["ds"],
    mapLines: ["NUS-ISS"],
    fullTitle: "National University of Singapore (ISS)",
    subtitle: "Research Assistant · Digital Innovation & Design",
    meta: "Singapore · May to Aug 2023",
    desc: "Worked at Singapore's top ranked university on user research for global blended learning programmes and built a learner analytics dashboard.",
    x: 518,
    y: 229,
    labelPos: "top",
    type: "regular",
    links: [],
  },
  {
    id: "mediresource",
    order: 8,
    lines: ["ds"],
    mapLines: ["MediResource"],
    fullTitle: "MediResource Inc.",
    subtitle: "Product Designer · Digital Health SaaS",
    meta: "Toronto, ON · Jun to Dec 2024",
    desc: "Full time contract product designer shipping digital health web products and scalable design components across patient and clinical tools.",
    x: 728,
    y: 192,
    labelPos: "bottom",
    type: "regular",
    links: [],
  },

  // Education Line
  {
    id: "waterloo",
    order: 2,
    lines: ["ed"],
    mapLines: ["University of", "Waterloo"],
    fullTitle: "University of Waterloo",
    subtitle: "Top Canadian Tech & HCI University · Dean's Honors (3.9 / 4.0)",
    meta: "Waterloo, ON · 2020 to 2024",
    desc: "Bachelor of Global Business and Digital Arts (HCI), with a Diploma in Japanese Language including Tottori University summer immersion.",
    x: 275,
    y: 330,
    labelPos: "bottom",
    type: "regular",
    links: [],
  },
  {
    id: "ntu",
    order: 3,
    lines: ["ed"],
    mapLines: ["Nanyang Technological", "University"],
    fullTitle: "Nanyang Technological University",
    subtitle: "Top Ranked Asian University · Semester Abroad (ADM)",
    meta: "Singapore · Aug to Dec 2022",
    desc: "Exchange semester at the School of Art, Design and Media studying Interactive Product Design, 3D Production, CAD, and Game Design.",
    x: 410,
    y: 330,
    labelPos: "bottom",
    type: "regular",
    links: [],
  },
  {
    id: "ubc",
    order: 9,
    lines: ["ed"],
    mapLines: ["University of", "British Columbia"],
    fullTitle: "The University of British Columbia",
    subtitle: "Top Canadian Research University · GPA 4.10 / 4.33 · On Leave",
    meta: "Vancouver, BC · 2025 to 2027",
    desc: "Master of Digital Media at the Centre for Digital Media focusing on Product Management and HCI. Currently on leave while working at IBM.",
    x: 765,
    y: 285,
    labelPos: "bottom",
    type: "regular",
    links: [],
  },
];

const MOBILE_FILTERS = [
  { id: "all", label: "All", color: null },
  { id: "pm", label: "Product & AI", color: "var(--transit-pm)" },
  { id: "ds", label: "Design & Research", color: "var(--transit-ds)" },
  { id: "ed", label: "Education", color: "var(--transit-ed)" },
];

export default function About() {
  const pageRef = useRef(null);
  const outletContext = useOutletContext();
  const transition = outletContext?.transition ?? {
    isInitialLoad: true,
    navigationType: "POP",
    routeKey: "/about",
  };
  const shouldAnimate = !transition.isInitialLoad && transition.navigationType !== "POP";

  const [selectedType, setSelectedType] = useState("station"); // "station" | "line"
  const [selectedId, setSelectedId] = useState("ibm");
  const [mobileFilter, setMobileFilter] = useState("all");
  const [mobileExpandedId, setMobileExpandedId] = useState("ibm");

  const revealTargets = useMemo(
    () => [
      { selector: ".page-reveal-about-hero", delay: 0 },
      { selector: ".page-reveal-about-transit", delay: 180 },
    ],
    [],
  );

  usePageReveal(pageRef, revealTargets, {
    play: shouldAnimate,
    revealKey: transition.routeKey,
  });

  const activeLineFilter = selectedType === "line" ? selectedId : null;
  const lineOpacity = (lineId) => {
    if (!activeLineFilter) return lineId === "pm" ? 1 : 0.88;
    return activeLineFilter === lineId ? 1 : 0.14;
  };

  const handleCanvasClick = () => {
    if (selectedType === "line") {
      setSelectedType("station");
      setSelectedId("ibm");
    }
  };

  const handleLineClick = (event, lineId) => {
    event.stopPropagation();
    if (selectedType === "line" && selectedId === lineId) {
      setSelectedType("station");
      setSelectedId("ibm");
    } else {
      setSelectedType("line");
      setSelectedId(lineId);
    }
  };

  const handleStationClick = (event, stationId) => {
    event.stopPropagation();
    setSelectedType("station");
    setSelectedId(stationId);
  };

  const handleMobileFilterChange = (filterId) => {
    setMobileFilter(filterId);
    const filtered = STATIONS.filter((s) => filterId === "all" || s.lines.includes(filterId)).sort(
      (a, b) => b.order - a.order,
    );
    if (!filtered.some((s) => s.id === mobileExpandedId) && filtered.length) {
      setMobileExpandedId(filtered[0].id);
    }
  };

  const handleKeyActivate = (event, callback) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      callback(event);
    }
  };

  const activeStation = STATIONS.find((s) => s.id === selectedId) ?? STATIONS[3];
  const activeLine = LINES[selectedId];
  const mobileStations = useMemo(
    () =>
      STATIONS.filter((s) => mobileFilter === "all" || s.lines.includes(mobileFilter)).sort(
        (a, b) => b.order - a.order,
      ),
    [mobileFilter],
  );

  const heroClassName = shouldAnimate
    ? "intro page-reveal-target page-reveal-grid page-reveal-about-hero"
    : "intro page-reveal-about-hero";
  const bodyClassName = shouldAnimate
    ? "page-reveal-target page-reveal-grid page-reveal-about-transit"
    : "page-reveal-about-transit";
  const revealStyle = shouldAnimate
    ? { "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }
    : undefined;

  const pmOp = lineOpacity("pm");
  const dsOp = lineOpacity("ds");
  const edOp = lineOpacity("ed");

  return (
    <section ref={pageRef} className="about-transit-page">
      <header className={heroClassName} style={revealStyle}>
        <h1>Christal Lyu</h1>
        <p>Product Manager @IBM Data, AI &amp; Automation</p>
      </header>

      <div className={bodyClassName} style={revealStyle}>
        {/* DESKTOP: Horizontal MTR Transit Map */}
        <section className="transit-desktop" aria-label="Experience transit map">
          <div className="transit-map-scroll">
            <svg
              className="transit-svg"
              viewBox="0 0 1100 400"
              role="img"
              aria-label="Chronological career and education transit map"
            >
              <rect x="0" y="0" width="1100" height="400" fill="transparent" onClick={handleCanvasClick} />

              {/* Education Line (Olive Green) */}
              <path
                className="transit-track"
                d="M 212 330 L 535 330 Q 553 330 566 317 L 585 298 Q 598 285 616 285 L 765 285"
                fill="none"
                stroke="var(--transit-ed)"
                strokeWidth="3.8"
                strokeOpacity={edOp}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                className="transit-track"
                x1="765"
                y1="285"
                x2="1055"
                y2="285"
                stroke="var(--transit-ed)"
                strokeWidth="3"
                strokeOpacity={edOp * 0.52}
                strokeDasharray="6 7"
                strokeLinecap="round"
              />
              <text
                x="945"
                y="307"
                textAnchor="middle"
                fill="var(--transit-muted)"
                fillOpacity={edOp * 0.85}
                fontSize="12"
                fontWeight="500"
              >
                on leave
              </text>

              {/* Design & Research Line (Editorial Rose-Plum) */}
              <path
                className="transit-track"
                d="M 152 229 L 522 229 Q 538 229 548 219 L 558 202 Q 568 192 584 192 L 764 192 Q 780 192 792 180 L 804 168 Q 816 156 832 156 L 845 156"
                fill="none"
                stroke="var(--transit-ds)"
                strokeWidth="3.8"
                strokeOpacity={dsOp}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Product & AI Main Bold Line (IBM Blue) */}
              <path
                className="transit-track"
                d="M 526 136 L 606 136 Q 620 136 630 126 L 637 118 Q 647 108 662 108 L 714 108 Q 728 108 738 98 L 740 96 Q 750 86 766 86 L 945 86"
                fill="none"
                stroke="var(--transit-pm)"
                strokeWidth="6"
                strokeOpacity={pmOp}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Dashed connector from IBM into Hollow Orange Star */}
              <path
                className="transit-track"
                d="M 945 86 L 976 86 Q 994 86 1008 74 L 1026 65"
                fill="none"
                stroke="var(--transit-star)"
                strokeWidth="3.8"
                strokeOpacity={pmOp * 0.88}
                strokeDasharray="5 6"
                strokeLinecap="round"
              />

              {/* Clickable Full-Name Line Pills */}
              <g
                className="transit-badge"
                style={{ opacity: pmOp }}
                role="button"
                tabIndex={0}
                aria-label="Select Product and AI line"
                aria-pressed={activeLineFilter === "pm"}
                onClick={(e) => handleLineClick(e, "pm")}
                onKeyDown={(e) => handleKeyActivate(e, (ev) => handleLineClick(ev, "pm"))}
              >
                <g className="transit-badge-inner">
                  {activeLineFilter === "pm" ? (
                    <rect
                      x="421"
                      y="118"
                      width="112"
                      height="36"
                      rx="6"
                      fill="var(--transit-pm)"
                      fillOpacity="0.18"
                    />
                  ) : null}
                  <rect x="425" y="122" width="104" height="28" rx="4" fill="var(--transit-pm)" />
                  <text x="477" y="140.5" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                    Product &amp; AI
                  </text>
                </g>
              </g>

              <g
                className="transit-badge"
                style={{ opacity: dsOp }}
                role="button"
                tabIndex={0}
                aria-label="Select Design and Research line"
                aria-pressed={activeLineFilter === "ds"}
                onClick={(e) => handleLineClick(e, "ds")}
                onKeyDown={(e) => handleKeyActivate(e, (ev) => handleLineClick(ev, "ds"))}
              >
                <g className="transit-badge-inner">
                  {activeLineFilter === "ds" ? (
                    <rect
                      x="12"
                      y="211"
                      width="146"
                      height="36"
                      rx="6"
                      fill="var(--transit-ds)"
                      fillOpacity="0.18"
                    />
                  ) : null}
                  <rect x="16" y="215" width="138" height="28" rx="4" fill="var(--transit-ds)" />
                  <text x="85" y="233.5" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                    Design &amp; Research
                  </text>
                </g>
              </g>

              <g
                className="transit-badge"
                style={{ opacity: edOp }}
                role="button"
                tabIndex={0}
                aria-label="Select Education line"
                aria-pressed={activeLineFilter === "ed"}
                onClick={(e) => handleLineClick(e, "ed")}
                onKeyDown={(e) => handleKeyActivate(e, (ev) => handleLineClick(ev, "ed"))}
              >
                <g className="transit-badge-inner">
                  {activeLineFilter === "ed" ? (
                    <rect
                      x="124"
                      y="312"
                      width="94"
                      height="36"
                      rx="6"
                      fill="var(--transit-ed)"
                      fillOpacity="0.18"
                    />
                  ) : null}
                  <rect x="128" y="316" width="86" height="28" rx="4" fill="var(--transit-ed)" />
                  <text x="171" y="334.5" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                    Education
                  </text>
                </g>
              </g>

              {/* Stations */}
              {STATIONS.map((s) => {
                const isSelected = selectedType === "station" && selectedId === s.id;
                const matchesLine = !activeLineFilter || s.lines.includes(activeLineFilter);
                const groupOpacity = matchesLine ? 1 : 0.16;
                const primaryCol = LINES[s.lines[0]].cssVar;

                if (s.type === "spark") {
                  return (
                    <g
                      key={s.id}
                      className="transit-station"
                      style={{ opacity: groupOpacity }}
                      role="button"
                      tabIndex={0}
                      aria-label="What comes next"
                      aria-pressed={isSelected}
                      onClick={(e) => handleStationClick(e, s.id)}
                      onKeyDown={(e) => handleKeyActivate(e, (ev) => handleStationClick(ev, s.id))}
                    >
                      <g transform={`translate(${s.x}, ${s.y})`}>
                        <circle cx="0" cy="0" r="30" fill="transparent" />
                        <g className="transit-star-halo">
                          <path
                            d="M 0 -22 C 2.5 -7.5, 7.5 -2.5, 22 0 C 7.5 2.5, 2.5 7.5, 0 22 C -2.5 7.5, -7.5 2.5, -22 0 C -7.5 -2.5, -2.5 -7.5, 0 -22 Z"
                            fill="var(--transit-star)"
                            fillOpacity="0.22"
                          />
                        </g>
                        <g className="transit-star-inner">
                          <path
                            d="M 0 -16 C 1.8 -5.4, 5.4 -1.8, 16 0 C 5.4 1.8, 1.8 5.4, 0 16 C -1.8 5.4, -5.4 1.8, -16 0 C -5.4 -1.8, -1.8 -5.4, 0 -16 Z"
                            fill={isSelected ? "var(--transit-star)" : "var(--bg)"}
                            stroke="var(--transit-star)"
                            strokeWidth={isSelected ? 3 : 2.6}
                            strokeLinejoin="round"
                          />
                        </g>
                      </g>
                    </g>
                  );
                }

                const pillTop = s.type === "interchange" ? s.y - 12 : 0;
                const pillH = s.type === "interchange" ? s.interchangeToY - s.y + 24 : 0;
                const baseLabelY =
                  s.labelPos === "top"
                    ? s.type === "interchange"
                      ? s.y - 24
                      : s.y - 22
                    : s.y + 28;

                return (
                  <g
                    key={s.id}
                    className="transit-station"
                    style={{ opacity: groupOpacity }}
                    role="button"
                    tabIndex={0}
                    aria-label={s.fullTitle}
                    aria-pressed={isSelected}
                    onClick={(e) => handleStationClick(e, s.id)}
                    onKeyDown={(e) => handleKeyActivate(e, (ev) => handleStationClick(ev, s.id))}
                  >
                    <circle cx={s.x} cy={s.y} r="24" fill="transparent" />
                    {s.interchangeToY ? (
                      <rect
                        x={s.x - 18}
                        y={s.y - 16}
                        width="36"
                        height={s.interchangeToY - s.y + 32}
                        fill="transparent"
                      />
                    ) : null}

                    {s.type === "interchange" ? (
                      <>
                        {isSelected ? (
                          <rect
                            x={s.x - 16}
                            y={pillTop - 5}
                            width="32"
                            height={pillH + 10}
                            rx="16"
                            fill="var(--text)"
                            fillOpacity="0.12"
                          />
                        ) : null}
                        <g className="transit-node-core">
                          <rect
                            x={s.x - 11}
                            y={pillTop}
                            width="22"
                            height={pillH}
                            rx="11"
                            fill={isSelected ? "var(--text)" : "var(--bg)"}
                            stroke="var(--text)"
                            strokeWidth="2.2"
                          />
                          <line
                            x1={s.x}
                            y1={s.y + 8}
                            x2={s.x}
                            y2={s.interchangeToY - 8}
                            stroke={isSelected ? "var(--bg)" : "var(--line)"}
                            strokeOpacity={isSelected ? 0.35 : 1}
                            strokeWidth="2"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={s.x}
                            cy={s.y}
                            r="5.2"
                            fill="var(--transit-pm)"
                            stroke={isSelected ? "var(--bg)" : "none"}
                            strokeWidth="1.5"
                          />
                          <circle
                            cx={s.x}
                            cy={s.interchangeToY}
                            r="4.6"
                            fill="var(--transit-ds)"
                            stroke={isSelected ? "var(--bg)" : "none"}
                            strokeWidth="1.5"
                          />
                        </g>
                      </>
                    ) : s.type === "current" ? (
                      <>
                        {isSelected ? (
                          <circle
                            cx={s.x}
                            cy={s.y}
                            r="18"
                            fill="none"
                            stroke="var(--transit-pm)"
                            strokeWidth="2"
                            strokeOpacity="0.45"
                          />
                        ) : null}
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r={isSelected ? 15 : 14}
                          fill="var(--transit-pm)"
                          fillOpacity={isSelected ? 0.16 : 0.1}
                        />
                        <circle
                          className="transit-node-core"
                          cx={s.x}
                          cy={s.y}
                          r="10"
                          fill="var(--transit-pm)"
                          stroke="var(--bg)"
                          strokeWidth="2.8"
                        />
                        <text
                          x={s.x}
                          y={s.y + 28}
                          textAnchor="middle"
                          fill="var(--transit-pm)"
                          fontSize="12"
                          fontWeight="700"
                          letterSpacing="0.05em"
                        >
                          NOW
                        </text>
                      </>
                    ) : isSelected ? (
                      <>
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r="15"
                          fill="none"
                          stroke={primaryCol}
                          strokeWidth="1.8"
                          strokeOpacity="0.45"
                        />
                        <circle
                          className="transit-node-core"
                          cx={s.x}
                          cy={s.y}
                          r="9.5"
                          fill={primaryCol}
                          stroke="var(--bg)"
                          strokeWidth="2.5"
                        />
                      </>
                    ) : (
                      <circle
                        className="transit-node-core"
                        cx={s.x}
                        cy={s.y}
                        r="7.5"
                        fill="var(--bg)"
                        stroke={primaryCol}
                        strokeWidth="2.8"
                      />
                    )}

                    {s.mapLines.map((lineText, idx) => {
                      const yPos =
                        s.labelPos === "top"
                          ? baseLabelY - (s.mapLines.length - 1 - idx) * 16
                          : baseLabelY + idx * 17;
                      const isMajor = s.type === "interchange" || s.type === "current";
                      return (
                        <text
                          key={`${s.id}-${lineText}`}
                          x={s.x}
                          y={yPos}
                          textAnchor="middle"
                          fill={isSelected ? primaryCol : "var(--text)"}
                          fontSize={isMajor ? 14 : 13.5}
                          fontWeight={isSelected || isMajor ? "700" : "600"}
                        >
                          {lineText}
                        </text>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Fixed-Height Detail Panel */}
          <div className="transit-detail" aria-live="polite">
            {selectedType === "line" && activeLine ? (
              <>
                <div className="transit-detail-head">
                  <div className="transit-detail-title-wrap">
                    <span className="transit-line-pill" style={{ background: activeLine.cssVar }}>
                      {activeLine.name}
                    </span>
                    <h2>{activeLine.name} Line</h2>
                  </div>
                  <span className="transit-detail-meta">{activeLine.span}</span>
                </div>
                <p className="transit-detail-sub">{activeLine.subtitle}</p>
                <p className="transit-detail-desc">{activeLine.summary}</p>
                <div className="transit-detail-links" />
              </>
            ) : (
              <>
                <div className="transit-detail-head">
                  <div className="transit-detail-title-wrap">
                    {activeStation.lines.map((lid) => {
                      const lineObj = LINES[lid];
                      const bg = activeStation.type === "spark" ? "var(--transit-star)" : lineObj.cssVar;
                      const label = activeStation.type === "spark" ? "Next" : lineObj.name;
                      return (
                        <span key={lid} className="transit-line-pill" style={{ background: bg }}>
                          {label}
                        </span>
                      );
                    })}
                    <h2>{activeStation.fullTitle}</h2>
                  </div>
                  <span className="transit-detail-meta">{activeStation.meta}</span>
                </div>
                <p className="transit-detail-sub">{activeStation.subtitle}</p>
                <p className="transit-detail-desc">{activeStation.desc}</p>
                <div className="transit-detail-links">
                  {activeStation.links.map((item) => (
                    <a
                      key={item.label}
                      className="case-inline-link"
                      href={item.href}
                      target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
                    >
                      {item.label}
                      <ArrowIcon />
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* MOBILE: Vertical Transit Rail + Inline Accordion */}
        <section className="transit-mobile" aria-label="Experience transit list">
          <div className="transit-m-filters" role="tablist" aria-label="Filter experience by line">
            {MOBILE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={mobileFilter === f.id}
                className={`transit-m-filter-btn${mobileFilter === f.id ? " is-active" : ""}`}
                onClick={() => handleMobileFilterChange(f.id)}
              >
                {f.color ? <span className="transit-m-swatch" style={{ background: f.color }} /> : null}
                <span>{f.label}</span>
              </button>
            ))}
          </div>

          <div className="transit-m-rail">
            {mobileStations.map((s, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === mobileStations.length - 1;
              const isOpen = mobileExpandedId === s.id;
              const activeColor =
                mobileFilter !== "all"
                  ? LINES[mobileFilter].cssVar
                  : s.type === "spark"
                    ? "var(--transit-star)"
                    : LINES[s.lines[0]].cssVar;

              const topStyle = isFirst
                ? { background: "transparent" }
                : {
                    background: s.type === "spark" ? "transparent" : activeColor,
                    opacity: 0.65,
                  };
              const botStyle = isLast
                ? { background: "transparent" }
                : s.type === "spark"
                  ? { borderLeft: "3px dashed var(--transit-star)", width: 0, opacity: 0.75 }
                  : { background: activeColor, opacity: 0.65 };

              const tagText = s.type === "current" ? "NOW" : s.id === "ubc" ? "On leave" : "";

              return (
                <div key={s.id} className="transit-m-station">
                  <div className="transit-m-track-col" aria-hidden="true">
                    <div className="transit-m-line-top" style={topStyle} />
                    {s.type === "spark" ? (
                      <span className="transit-m-star">
                        <svg viewBox="0 0 28 28" width="22" height="22">
                          <path
                            d="M14 2 C15.4 10, 18 12.6, 26 14 C18 15.4, 15.4 18, 14 26 C12.6 18, 10 15.4, 2 14 C10 12.6, 12.6 10, 14 2 Z"
                            fill={isOpen ? "var(--transit-star)" : "var(--bg)"}
                            stroke="var(--transit-star)"
                            strokeWidth="2.4"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    ) : s.type === "current" ? (
                      <span className="transit-m-current" />
                    ) : s.type === "interchange" && mobileFilter === "all" ? (
                      <span className={`transit-m-interchange${isOpen ? " is-open" : ""}`}>
                        <i style={{ background: "var(--transit-pm)" }} />
                        <i style={{ background: "var(--transit-ds)" }} />
                      </span>
                    ) : (
                      <span
                        className="transit-m-circle"
                        style={{
                          borderColor: activeColor,
                          background: isOpen ? activeColor : "var(--bg)",
                        }}
                      />
                    )}
                    <div className="transit-m-line-bot" style={botStyle} />
                  </div>

                  <div>
                    <button
                      type="button"
                      className="transit-m-row-btn"
                      aria-expanded={isOpen}
                      onClick={() => setMobileExpandedId((cur) => (cur === s.id ? null : s.id))}
                    >
                      <div className="transit-m-row-head">
                        <span className="transit-m-row-name">{s.fullTitle}</span>
                        {tagText ? (
                          <span
                            className="transit-m-row-tag"
                            style={s.type === "current" ? { color: "var(--transit-pm)" } : undefined}
                          >
                            {tagText}
                          </span>
                        ) : null}
                      </div>
                      <div className="transit-m-row-sub">{s.subtitle}</div>
                    </button>

                    {isOpen ? (
                      <div className="transit-m-expanded">
                        <div className="transit-m-expanded-meta">{s.meta}</div>
                        <div>{s.desc}</div>
                        {s.links.length ? (
                          <div className="transit-m-expanded-links">
                            {s.links.map((item) => (
                              <a
                                key={item.label}
                                className="case-inline-link"
                                href={item.href}
                                target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                                rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
                              >
                                {item.label}
                                <ArrowIcon />
                              </a>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
}

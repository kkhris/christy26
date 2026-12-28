import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import ArrowIcon from "../components/ArrowIcon";
import usePageReveal from "../hooks/usePageReveal";
import "./About.css";

const TRACK_PATHS = {
  pm: "M 604 136 L 680 136 Q 692 136 700 126 L 707 118 Q 715 108 728 108 L 784 108 Q 798 108 808 98 L 810 96 Q 820 86 836 86 L 968 86",
  ds: "M 152 229 L 614 229 Q 628 229 637 219 L 644 202 Q 652 192 666 192 L 826 192 Q 840 192 852 180 L 864 168 Q 876 156 890 156 L 900 156",
  ed: "M 242 330 L 660 330 Q 676 330 688 318 L 708 297 Q 720 285 738 285 L 840 285",
};

const LINES = {
  pm: {
    id: "pm",
    name: "Product & AI",
    cssVar: "var(--transit-pm)",
    span: "2023 to Present",
    subtitle: "4 stops across Canada, from 0 to 1 launches to enterprise scale",
    summary:
      "Shipping AI products from early 0 to 1 prototypes and capstones to enterprise decision intelligence releases.",
  },
  ds: {
    id: "ds",
    name: "Design & Research",
    cssVar: "var(--transit-ds)",
    span: "2018 to 2026",
    subtitle: "6 stops across Vancouver, San Diego, Singapore, and Toronto",
    summary:
      "Visual craft, user research, and end to end product design across editorial, FinTech, and digital health SaaS.",
  },
  ed: {
    id: "ed",
    name: "Education",
    cssVar: "var(--transit-ed)",
    span: "2020 to 2027",
    subtitle: "3 universities across Canada and Singapore",
    summary:
      "Interdisciplinary HCI, design, and business studies across Waterloo, NTU, and UBC (currently on leave at IBM).",
  },
};

const STATIONS = [
  // Product & AI Line (strictly chronological x left -> right)
  {
    id: "bg",
    order: 6,
    lines: ["pm", "ds"],
    mapLines: ["Blue", "Guardian"],
    fullTitle: "Blue Guardian",
    subtitle: "Founding Product Designer",
    meta: "London, ON · Nov 2023 to Jun 2024",
    desc: "Took a generative AI wellness chatbot 0 to 1 from blank canvas to launch, reaching 300+ users across 3+ conversation modes.",
    x: 668,
    y: 136,
    interchangeToY: 192,
    labelPos: "top",
    type: "interchange",
  },
  {
    id: "sunlife",
    order: 7,
    lines: ["pm"],
    mapLines: ["Sun Life"],
    fullTitle: "Sun Life",
    subtitle: "Product Manager, Capstone",
    meta: "Waterloo, ON · Jan to Apr 2024",
    desc: "Scoped and roadmapped my first enterprise PM project with Sun Life stakeholders, bridging research insights and delivery.",
    x: 735,
    y: 108,
    labelPos: "top",
    type: "regular",
  },
  {
    id: "accenture",
    order: 10,
    lines: ["pm", "ds"],
    mapLines: ["Accenture"],
    fullTitle: "Accenture, Wildlight AI",
    subtitle: "Product Manager",
    meta: "Vancouver, BC · Jan to Apr 2026",
    desc: (
      <>
        Led a 6 person team 0 to 1 in 3 months, cutting onboarding 70% ahead of our showcase at{" "}
        <a className="case-inline-link" href="https://vancouver.websummit.com/" target="_blank" rel="noreferrer">
          Web Summit Vancouver 2026
          <ArrowIcon />
        </a>
        .
      </>
    ),
    x: 900,
    y: 86,
    interchangeToY: 156,
    labelPos: "top",
    type: "interchange",
  },
  {
    id: "ibm",
    order: 11,
    lines: ["pm"],
    mapLines: ["IBM"],
    fullTitle: "IBM, Decision Intelligence",
    subtitle: "Product Manager",
    meta: "Markham, ON · May 2026 to Present",
    desc: (
      <>
        Cut policy review time 40% for 30+ enterprise teams in{" "}
        <a
          className="case-inline-link"
          href="https://www.ibm.com/products/decision-intelligence"
          target="_blank"
          rel="noreferrer"
        >
          IBM&apos;s October 2026 release
          <ArrowIcon />
        </a>{" "}
        and{" "}
        <a
          className="case-inline-link"
          href="https://www.ibm.com/products/decision-intelligence"
          target="_blank"
          rel="noreferrer"
        >
          IDC MarketScape Leader
          <ArrowIcon />
        </a>{" "}
        submission.
      </>
    ),
    x: 968,
    y: 86,
    labelPos: "top",
    type: "current",
  },
  {
    id: "future",
    order: 12,
    lines: ["pm"],
    mapLines: [],
    fullTitle: "What comes next",
    subtitle: "Where I go next depends on you",
    meta: "Next stop: TBD",
    desc: "Enter a verified company email to request a copy of my resume.",
    x: 1046,
    y: 58,
    labelPos: "none",
    type: "spark",
  },

  // Design & Research Line
  {
    id: "kavyar",
    order: 1,
    lines: ["ds"],
    mapLines: ["KAVYAR"],
    fullTitle: "KAVYAR",
    subtitle: "Published Photographer",
    meta: "Vancouver, BC · Sep 2018 to May 2023",
    desc: "Shot editorial series featured internationally in Marika Magazine (118k) and Shuba Magazine (106k), honing visual taste.",
    x: 190,
    y: 229,
    labelPos: "top",
    type: "regular",
  },
  {
    id: "mybalto",
    order: 4,
    lines: ["ds"],
    mapLines: ["myBalto"],
    fullTitle: "The myBalto Foundation",
    subtitle: "Product Designer",
    meta: "San Diego, CA · May to Jul 2023",
    desc: "Shaped consumer financial workflows and digital care tools for a California pet and veterinary FinTech startup.",
    x: 530,
    y: 229,
    labelPos: "top",
    type: "regular",
  },
  {
    id: "nus",
    order: 5,
    lines: ["ds"],
    mapLines: ["NUS-ISS"],
    fullTitle: "National University of Singapore, ISS",
    subtitle: "Research Assistant",
    meta: "Singapore · May to Aug 2023",
    desc: "Redesigned blended learning for 2,000+ global learners and built an analytics dashboard cutting reporting time by 50%.",
    x: 598,
    y: 229,
    labelPos: "top",
    type: "regular",
  },
  {
    id: "mediresource",
    order: 8,
    lines: ["ds"],
    mapLines: ["MediResource"],
    fullTitle: "MediResource Inc.",
    subtitle: "Product Designer",
    meta: "Toronto, ON · Jun to Dec 2024",
    desc: "Shipped responsive digital health SaaS flows and reusable design components on contract for Canadian clinical web tools.",
    x: 790,
    y: 192,
    labelPos: "bottom",
    type: "regular",
  },

  // Education Line
  {
    id: "waterloo",
    order: 2,
    lines: ["ed"],
    mapLines: ["University of", "Waterloo"],
    fullTitle: "University of Waterloo",
    subtitle: "Bachelor of Global Business & Digital Arts",
    meta: "Waterloo, ON · 2020 to 2024",
    desc: "HCI and business with Dean's Honors (3.9 / 4.0) plus a Japanese Language Diploma and Tottori University summer immersion.",
    x: 300,
    y: 330,
    labelPos: "bottom",
    type: "regular",
  },
  {
    id: "ntu",
    order: 3,
    lines: ["ed"],
    mapLines: ["Nanyang Technological", "University"],
    fullTitle: "Nanyang Technological University",
    subtitle: "Semester Abroad, School of Art, Design and Media",
    meta: "Singapore · Aug to Dec 2022",
    desc: "Exchange term exploring Interactive Product Design, 3D Production, CAD, and Game Design across ADM studio courses.",
    x: 470,
    y: 330,
    labelPos: "bottom",
    type: "regular",
  },
  {
    id: "ubc",
    order: 9,
    lines: ["ed"],
    mapLines: ["University of", "British Columbia"],
    fullTitle: "The University of British Columbia",
    subtitle: "Master of Digital Media (On leave)",
    meta: "Vancouver, BC · 2025 to 2027",
    desc: "Focused on PM and HCI at the Centre for Digital Media (GPA 4.10 / 4.33), currently on leave while building at IBM.",
    x: 840,
    y: 285,
    labelPos: "bottom",
    type: "regular",
  },
];

const MOBILE_FILTERS = [
  { id: "all", label: "All", color: null },
  { id: "pm", label: "Product & AI", color: "var(--transit-pm)" },
  { id: "ds", label: "Design & Research", color: "var(--transit-ds)" },
  { id: "ed", label: "Education", color: "var(--transit-ed)" },
];

const BLOCKED_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.jp",
  "yahoo.ca",
  "hotmail.com",
  "hotmail.co.uk",
  "outlook.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "qq.com",
  "163.com",
  "126.com",
  "foxmail.com",
  "sina.com",
  "naver.com",
  "yandex.com",
  "mail.com",
  "gmx.com",
  "zoho.com",
  "mailinator.com",
  "guerrillamail.com",
  "tempmail.com",
  "10minutemail.com",
  "trashmail.com",
  "yopmail.com",
  "sharklasers.com",
  "fakeinbox.com",
  "dispostable.com",
  "throwaway.email",
  "getnada.com",
  "temp-mail.org",
  "uwaterloo.ca",
  "ubc.ca",
  "utoronto.ca",
  "mcgill.ca",
  "sfu.ca",
  "yorku.ca",
  "mcmaster.ca",
  "queensu.ca",
  "uwo.ca",
  "ualberta.ca",
  "concordia.ca",
  "nus.edu.sg",
  "ntu.edu.sg",
]);

function validateCompanyEmail(rawEmail) {
  const email = rawEmail.trim().toLowerCase();
  const match = /^[^\s@]+@([^\s@]+\.[^\s@]{2,})$/.exec(email);
  if (!match) {
    return { ok: false, message: "Please enter a valid work email address." };
  }

  const domain = match[1];
  const isAcademic =
    domain.endsWith(".edu") ||
    domain.includes(".edu.") ||
    domain.includes(".ac.") ||
    domain.startsWith("student.") ||
    domain.startsWith("alumni.");

  if (isAcademic) {
    return { ok: false, message: "School emails aren't accepted. Please use a company email." };
  }

  if (BLOCKED_EMAIL_DOMAINS.has(domain)) {
    return { ok: false, message: "Please use a company email address instead of a personal or temporary one." };
  }

  return { ok: true, email };
}

function findClosestPathLength(pathEl, targetX, targetY) {
  const total = pathEl.getTotalLength();
  const steps = Math.max(40, Math.round(total / 6));
  let bestLen = 0;
  let bestDist = Infinity;

  for (let i = 0; i <= steps; i += 1) {
    const len = (i / steps) * total;
    const pt = pathEl.getPointAtLength(len);
    const dx = pt.x - targetX;
    const dy = pt.y - targetY;
    const dist = dx * dx + dy * dy;
    if (dist < bestDist) {
      bestDist = dist;
      bestLen = len;
    }
  }
  return bestLen;
}

const TOUR_STEPS = [
  { type: "line", id: "pm", ms: 3800 },
  { type: "line", id: "ds", ms: 3800 },
  { type: "line", id: "ed", ms: 3800 },
  ...STATIONS.slice()
    .sort((a, b) => a.order - b.order)
    .map((s) => ({ type: "station", id: s.id, ms: s.id === "future" ? 0 : 3400 })),
];

export default function About() {
  const pageRef = useRef(null);
  const trackRefs = useRef({});
  const travelerRef = useRef(null);
  const prevStationRef = useRef(null);
  const animFrameRef = useRef(null);
  const tourTimerRef = useRef(null);

  const outletContext = useOutletContext();
  const transition = outletContext?.transition ?? {
    isInitialLoad: true,
    navigationType: "POP",
    routeKey: "/about",
  };
  const shouldAnimate = !transition.isInitialLoad && transition.navigationType !== "POP";

  const [selectedType, setSelectedType] = useState("none"); // "none" | "station" | "line"
  const [selectedId, setSelectedId] = useState(null);
  const [mobileFilter, setMobileFilter] = useState("all");
  const [mobileExpandedId, setMobileExpandedId] = useState("ibm");
  const [travelState, setTravelState] = useState(null); // { x, y, color, toId }
  const [resumeEmail, setResumeEmail] = useState("");
  const [resumeStatus, setResumeStatus] = useState(null); // { type: "error" | "success", text }
  const [tourIndex, setTourIndex] = useState(-1); // -1 = inactive
  const [suppressStopHover, setSuppressStopHover] = useState(false);

  const isTourActive = tourIndex >= 0;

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

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (tourTimerRef.current) clearTimeout(tourTimerRef.current);
    };
  }, []);

  const stopTravel = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setTravelState(null);
  };

  const stopTour = () => {
    if (tourTimerRef.current) {
      clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    setSuppressStopHover(false);
    setTourIndex(-1);
  };

  const handleStopTourClick = () => {
    stopTour();
    stopTravel();
    prevStationRef.current = null;
    setSelectedType("none");
    setSelectedId(null);
  };

  const animateTravel = (fromStation, toStation) => {
    stopTravel();
    if (!fromStation || !toStation || fromStation.id === toStation.id) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const isTrackNode = (s) => s.type === "regular" || s.type === "current";
    if (!isTrackNode(fromStation) || !isTrackNode(toStation)) return;

    // Only animate along a shared track; cross-line jumps simply cross-fade in place
    const sharedLine = toStation.lines.find((lid) => fromStation.lines.includes(lid));
    const pathEl = sharedLine ? trackRefs.current[sharedLine] : null;
    if (!sharedLine || !pathEl) return;

    const color = LINES[sharedLine].cssVar;
    const startLen = findClosestPathLength(pathEl, fromStation.x, fromStation.y);
    const endLen = findClosestPathLength(pathEl, toStation.x, toStation.y);
    const startPt = pathEl.getPointAtLength(startLen);
    const distance = Math.abs(endLen - startLen);
    const duration = Math.min(780, Math.max(520, distance * 1.4));
    const startTime = performance.now();

    setTravelState({
      x: startPt.x,
      y: startPt.y,
      color,
      toId: toStation.id,
    });

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Soft sine ease-in-out for a gentler glide
      const eased = -(Math.cos(Math.PI * t) - 1) / 2;
      const pt = pathEl.getPointAtLength(startLen + (endLen - startLen) * eased);

      if (travelerRef.current) {
        travelerRef.current.setAttribute("cx", pt.x.toFixed(2));
        travelerRef.current.setAttribute("cy", pt.y.toFixed(2));
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
        if (travelerRef.current) {
          travelerRef.current.setAttribute("cx", toStation.x.toFixed(2));
          travelerRef.current.setAttribute("cy", toStation.y.toFixed(2));
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (tourIndex < 0) return undefined;
    const step = TOUR_STEPS[tourIndex];
    if (!step) {
      setSuppressStopHover(false);
      setTourIndex(-1);
      return undefined;
    }

    if (step.type === "line") {
      stopTravel();
      setSelectedType("line");
      setSelectedId(step.id);
      prevStationRef.current = null;
    } else {
      const nextStation = STATIONS.find((s) => s.id === step.id);
      if (nextStation) {
        if (prevStationRef.current) {
          animateTravel(prevStationRef.current, nextStation);
        } else {
          stopTravel();
        }
        prevStationRef.current = nextStation;
        setSelectedType("station");
        setSelectedId(nextStation.id);
      }
    }

    if (!step.ms) {
      tourTimerRef.current = setTimeout(() => {
        setSuppressStopHover(false);
        setTourIndex(-1);
      }, 600);
      return () => clearTimeout(tourTimerRef.current);
    }

    tourTimerRef.current = setTimeout(() => {
      setTourIndex((cur) => (cur >= 0 ? cur + 1 : -1));
    }, step.ms);

    return () => {
      if (tourTimerRef.current) clearTimeout(tourTimerRef.current);
    };
  }, [tourIndex]);

  const startTour = () => {
    stopTravel();
    prevStationRef.current = null;
    setSuppressStopHover(true);
    setTourIndex(0);
  };

  const activeLineFilter = selectedType === "line" ? selectedId : null;
  const lineOpacity = (lineId) => {
    if (!activeLineFilter) return 1;
    return activeLineFilter === lineId ? 1 : 0.16;
  };

  const handleResumeSubmit = (event) => {
    event.preventDefault();
    const check = validateCompanyEmail(resumeEmail);
    if (!check.ok) {
      setResumeStatus({ type: "error", text: check.message });
      return;
    }
    setResumeStatus({
      type: "success",
      text: `Request noted for ${check.email}. I'll review and send it over soon.`,
    });
    setResumeEmail("");
  };

  const handleCanvasClick = () => {
    stopTour();
    if (selectedType !== "none") {
      stopTravel();
      setSelectedType("none");
      setSelectedId(null);
      prevStationRef.current = null;
    }
  };

  const handleLineClick = (event, lineId) => {
    event.stopPropagation();
    stopTour();
    stopTravel();
    if (selectedType === "line" && selectedId === lineId) {
      setSelectedType("none");
      setSelectedId(null);
      prevStationRef.current = null;
    } else {
      setSelectedType("line");
      setSelectedId(lineId);
      prevStationRef.current = null;
    }
  };

  const handleStationClick = (event, stationId) => {
    event.stopPropagation();
    stopTour();
    const nextStation = STATIONS.find((s) => s.id === stationId);
    if (selectedType === "station" && nextStation) {
      animateTravel(prevStationRef.current, nextStation);
    }
    prevStationRef.current = nextStation;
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
    ? "about-transit-body page-reveal-target page-reveal-grid page-reveal-about-transit"
    : "about-transit-body page-reveal-about-transit";
  const revealStyle = shouldAnimate
    ? { "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }
    : undefined;

  const pmOp = lineOpacity("pm");
  const dsOp = lineOpacity("ds");
  const edOp = lineOpacity("ed");
  const detailKey = `${selectedType}-${selectedId}`;

  return (
    <section ref={pageRef} className="about-transit-page">
      <header className={heroClassName} style={revealStyle}>
        <h1>Christal Lyu</h1>
        <p>From pixels to people, I build products with innovation and heart.</p>
      </header>

      <div className={bodyClassName} style={revealStyle}>
        {/* DESKTOP: Horizontal MTR Transit Map */}
        <section className="transit-desktop" aria-label="Experience transit map">
          <div className="transit-tour-slot">
            {isTourActive ? (
              <button
                type="button"
                className={`transit-tour-control is-playing${suppressStopHover ? " is-hover-suppressed" : ""}`}
                onClick={handleStopTourClick}
                onMouseLeave={() => setSuppressStopHover(false)}
                aria-label="Stop tour and reset map"
              >
                <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
                  <rect x="0.8" y="0.8" width="7.4" height="7.4" rx="1" fill="currentColor" />
                </svg>
                <span>Stop</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="transit-tour-control"
                  onClick={startTour}
                  aria-label="Play guided tour of the map"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M1.8 1.2 L8.8 5 L1.8 8.8 Z" fill="currentColor" />
                  </svg>
                  <span>Play tour</span>
                </button>
                <span className="transit-tour-hint">or click any stop to explore</span>
              </>
            )}
          </div>
          <div className="transit-map-scroll">
            <svg
              className="transit-svg"
              viewBox="0 0 1100 400"
              role="img"
              aria-label="Chronological career and education transit map"
            >
              <rect x="0" y="0" width="1100" height="400" fill="transparent" onClick={handleCanvasClick} />

              {/* Education Line (Soft Cool Gray) */}
              <path
                ref={(el) => {
                  trackRefs.current.ed = el;
                }}
                className="transit-track"
                d={TRACK_PATHS.ed}
                fill="none"
                stroke="var(--transit-ed)"
                strokeWidth="3.8"
                strokeOpacity={edOp}
                strokeLinecap="butt"
                strokeLinejoin="round"
              />
              <line
                className="transit-track"
                x1="840"
                y1="285"
                x2="1062"
                y2="285"
                stroke="var(--transit-ed)"
                strokeWidth="3"
                strokeOpacity={edOp * 0.52}
                strokeDasharray="6 7"
                strokeLinecap="round"
              />
              <path
                className="transit-track"
                d="M 1057 279.5 L 1064.5 285 L 1057 290.5"
                fill="none"
                stroke="var(--transit-ed)"
                strokeWidth="2.4"
                strokeOpacity={edOp * 0.65}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x="968"
                y="307"
                textAnchor="middle"
                fill="var(--transit-muted)"
                fillOpacity={edOp * 0.85}
                fontSize="12"
                fontWeight="500"
              >
                on leave
              </text>

              {/* Design & Research Line (Botanical Moss Green — Wood element) */}
              <path
                ref={(el) => {
                  trackRefs.current.ds = el;
                }}
                className="transit-track"
                d={TRACK_PATHS.ds}
                fill="none"
                stroke="var(--transit-ds)"
                strokeWidth="3.8"
                strokeOpacity={dsOp}
                strokeLinecap="butt"
                strokeLinejoin="round"
              />

              {/* Product & AI Main Bold Line (IBM Blue) */}
              <path
                ref={(el) => {
                  trackRefs.current.pm = el;
                }}
                className="transit-track"
                d={TRACK_PATHS.pm}
                fill="none"
                stroke="var(--transit-pm)"
                strokeWidth="6"
                strokeOpacity={pmOp}
                strokeLinecap="butt"
                strokeLinejoin="round"
              />

              {/* Dashed connector from IBM into Hollow Orange Star */}
              <path
                className="transit-track"
                d="M 968 86 L 992 86 Q 1008 86 1020 74 L 1032 65"
                fill="none"
                stroke="var(--transit-star)"
                strokeWidth="3.8"
                strokeOpacity={pmOp * 0.88}
                strokeDasharray="5 6"
                strokeLinecap="round"
              />

              {/* Clickable Full-Name Line Pills (opaque backing so zero track bleed shows through) */}
              <g
                className="transit-badge"
                role="button"
                tabIndex={0}
                aria-label="Select Product and AI line"
                aria-pressed={activeLineFilter === "pm"}
                onClick={(e) => handleLineClick(e, "pm")}
                onKeyDown={(e) => handleKeyActivate(e, (ev) => handleLineClick(ev, "pm"))}
              >
                <rect x="502" y="122" width="104" height="28" rx="4" fill="var(--bg)" />
                <g className="transit-badge-inner" style={{ opacity: pmOp }}>
                  {activeLineFilter === "pm" ? (
                    <rect
                      x="498"
                      y="118"
                      width="112"
                      height="36"
                      rx="6"
                      fill="var(--transit-pm)"
                      fillOpacity="0.18"
                    />
                  ) : null}
                  <rect x="502" y="122" width="104" height="28" rx="4" fill="var(--transit-pm)" />
                  <text x="554" y="140.5" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                    Product &amp; AI
                  </text>
                </g>
              </g>

              <g
                className="transit-badge"
                role="button"
                tabIndex={0}
                aria-label="Select Design and Research line"
                aria-pressed={activeLineFilter === "ds"}
                onClick={(e) => handleLineClick(e, "ds")}
                onKeyDown={(e) => handleKeyActivate(e, (ev) => handleLineClick(ev, "ds"))}
              >
                <rect x="16" y="215" width="138" height="28" rx="4" fill="var(--bg)" />
                <g className="transit-badge-inner" style={{ opacity: dsOp }}>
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
                role="button"
                tabIndex={0}
                aria-label="Select Education line"
                aria-pressed={activeLineFilter === "ed"}
                onClick={(e) => handleLineClick(e, "ed")}
                onKeyDown={(e) => handleKeyActivate(e, (ev) => handleLineClick(ev, "ed"))}
              >
                <rect x="158" y="316" width="86" height="28" rx="4" fill="var(--bg)" />
                <g className="transit-badge-inner" style={{ opacity: edOp }}>
                  {activeLineFilter === "ed" ? (
                    <rect
                      x="154"
                      y="312"
                      width="94"
                      height="36"
                      rx="6"
                      fill="var(--transit-ed)"
                      fillOpacity="0.18"
                    />
                  ) : null}
                  <rect x="158" y="316" width="86" height="28" rx="4" fill="var(--transit-ed)" />
                  <text x="201" y="334.5" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                    Education
                  </text>
                </g>
              </g>

              {/* Opaque backing knockouts so dimmed circles, IBM NOW dot, and star never reveal tracks behind them */}
              <g aria-hidden="true" pointerEvents="none">
                {STATIONS.map((s) => {
                  if (s.type === "interchange") return null;
                  if (s.type === "spark") {
                    return (
                      <g key={`ko-${s.id}`} transform={`translate(${s.x}, ${s.y})`}>
                        <path
                          d="M 0 -16 C 1.8 -5.4, 5.4 -1.8, 16 0 C 5.4 1.8, 1.8 5.4, 0 16 C -1.8 5.4, -5.4 1.8, -16 0 C -5.4 -1.8, -1.8 -5.4, 0 -16 Z"
                          fill="var(--bg)"
                          stroke="var(--bg)"
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                        />
                      </g>
                    );
                  }
                  if (s.type === "current") {
                    return <circle key={`ko-${s.id}`} cx={s.x} cy={s.y} r="13.5" fill="var(--bg)" />;
                  }
                  return <circle key={`ko-${s.id}`} cx={s.x} cy={s.y} r="8.2" fill="var(--bg)" />;
                })}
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
                            className="transit-star-path"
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
                        <rect
                          className={`transit-hover-halo${isSelected ? " is-selected" : ""}`}
                          x={s.x - 16}
                          y={pillTop - 5}
                          width="32"
                          height={pillH + 10}
                          rx="16"
                          fill="var(--text)"
                        />
                        <g className="transit-node-core">
                          <rect
                            className="transit-node-outline"
                            x={s.x - 11}
                            y={pillTop}
                            width="22"
                            height={pillH}
                            rx="11"
                            fill="var(--bg)"
                            stroke="var(--text)"
                            strokeWidth={isSelected ? "2.6" : "2"}
                          />
                          <line
                            x1={s.x}
                            y1={s.y + 8}
                            x2={s.x}
                            y2={s.interchangeToY - 8}
                            stroke="var(--line)"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                          />
                          <circle cx={s.x} cy={s.y} r="5" fill="var(--transit-pm)" />
                          <circle cx={s.x} cy={s.interchangeToY} r="4.5" fill="var(--transit-ds)" />
                        </g>
                      </>
                    ) : s.type === "current" ? (
                      <>
                        <circle
                          className={`transit-current-halo${isSelected ? " is-selected" : ""}`}
                          cx={s.x}
                          cy={s.y}
                          r={isSelected ? 15 : 14}
                          fill="var(--transit-pm)"
                        />
                        <circle
                          className="transit-node-core"
                          cx={s.x}
                          cy={s.y}
                          r="9"
                          fill="var(--transit-pm)"
                          stroke="var(--bg)"
                          strokeWidth="2.4"
                        />
                        <text
                          x={s.x}
                          y={s.y + 27}
                          textAnchor="middle"
                          fill="var(--transit-pm)"
                          fontSize="12"
                          fontWeight="600"
                          letterSpacing="0.05em"
                        >
                          NOW
                        </text>
                      </>
                    ) : (
                      <>
                        <circle
                          className="transit-hover-halo is-regular"
                          cx={s.x}
                          cy={s.y}
                          r="14"
                          fill={primaryCol}
                        />
                        <circle
                          className="transit-node-core transit-node-outline"
                          cx={s.x}
                          cy={s.y}
                          r="7"
                          fill="var(--bg)"
                          stroke={primaryCol}
                          strokeWidth="2.6"
                        />
                        <circle
                          className="transit-node-solid"
                          cx={s.x}
                          cy={s.y}
                          r="8.5"
                          fill={primaryCol}
                          stroke="var(--bg)"
                          strokeWidth="2.4"
                          style={{
                            opacity: isSelected && travelState?.toId !== s.id ? 1 : 0,
                          }}
                        />
                      </>
                    )}

                    {s.mapLines.map((lineText, idx) => {
                      const yPos =
                        s.labelPos === "top"
                          ? baseLabelY - (s.mapLines.length - 1 - idx) * 16
                          : baseLabelY + idx * 17;
                      return (
                        <text
                          key={`${s.id}-${lineText}`}
                          x={s.x}
                          y={yPos}
                          textAnchor="middle"
                          fill="var(--text)"
                          fontSize={13.5}
                          fontWeight={isSelected ? "700" : "600"}
                        >
                          {lineText}
                        </text>
                      );
                    })}
                  </g>
                );
              })}

              {/* Animated Traveling Dot (same-line track travel only; stays parked to avoid flicker) */}
              {travelState ? (
                <circle
                  ref={travelerRef}
                  cx={travelState.x}
                  cy={travelState.y}
                  r="8.5"
                  fill={travelState.color}
                  stroke="var(--bg)"
                  strokeWidth="2.4"
                  pointerEvents="none"
                />
              ) : null}

              {/* Minimal MTR-style legend in bottom-left open space */}
              <g className="transit-mini-legend" aria-hidden="true" pointerEvents="none">
                <g transform="translate(18, 321)">
                  <rect
                    x="0"
                    y="0"
                    width="11"
                    height="19"
                    rx="5.5"
                    fill="var(--bg)"
                    stroke="var(--text)"
                    strokeWidth="1.4"
                  />
                  <circle cx="5.5" cy="5.5" r="2.2" fill="var(--transit-pm)" />
                  <circle cx="5.5" cy="13.5" r="2.1" fill="var(--transit-ds)" />
                  <text
                    x="20"
                    y="13.5"
                    fill="var(--transit-muted)"
                    fontSize="12"
                    fontWeight="500"
                  >
                    Interchange
                  </text>
                </g>
                <g transform="translate(18, 353)">
                  <g transform="translate(5.5, 8)">
                    <path
                      d="M 0 -7 C 0.8 -2.3, 2.3 -0.8, 7 0 C 2.3 0.8, 0.8 2.3, 0 7 C -0.8 2.3, -2.3 0.8, -7 0 C -2.3 -0.8, -0.8 -2.3, 0 -7 Z"
                      fill="var(--bg)"
                      stroke="var(--transit-star)"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </g>
                  <text
                    x="20"
                    y="12"
                    fill="var(--transit-muted)"
                    fontSize="12"
                    fontWeight="500"
                  >
                    What&apos;s next
                  </text>
                </g>
              </g>
            </svg>
          </div>

          {/* Bottom area: completely empty on initial load (reserves space so map never shifts) */}
          {selectedType === "none" ? (
            <div className="transit-empty-spacer" aria-hidden="true" />
          ) : (
            <div className="transit-detail" aria-live="polite">
              <div key={detailKey} className="transit-detail-swap">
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
                  </>
                ) : activeStation.id === "future" ? (
                  <>
                    <div className="transit-detail-head">
                      <div className="transit-detail-title-wrap">
                        <span className="transit-line-pill" style={{ background: "var(--transit-star)" }}>
                          Next
                        </span>
                        <h2>{activeStation.fullTitle}</h2>
                      </div>
                      <span className="transit-detail-meta">{activeStation.meta}</span>
                    </div>
                    <p className="transit-detail-sub">{activeStation.subtitle}</p>
                    <div className="transit-resume-row">
                      <form className="transit-resume-form" onSubmit={handleResumeSubmit} noValidate>
                        <input
                          type="email"
                          className="transit-resume-input"
                          placeholder="you@company.com"
                          aria-label="Company email address"
                          value={resumeEmail}
                          onChange={(e) => {
                            setResumeEmail(e.target.value);
                            if (resumeStatus) setResumeStatus(null);
                          }}
                        />
                        <button type="submit" className="transit-resume-btn">
                          Request resume
                        </button>
                      </form>
                      <span
                        className={`transit-resume-feedback${resumeStatus?.type === "error" ? " is-error" : ""}`}
                      >
                        {resumeStatus ? resumeStatus.text : "Company email required. No personal or school emails."}
                      </span>
                    </div>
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
                  </>
                )}
              </div>
            </div>
          )}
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
                        {s.id === "future" ? (
                          <div className="transit-resume-row">
                            <form className="transit-resume-form" onSubmit={handleResumeSubmit} noValidate>
                              <input
                                type="email"
                                className="transit-resume-input"
                                placeholder="you@company.com"
                                aria-label="Company email address"
                                value={resumeEmail}
                                onChange={(e) => {
                                  setResumeEmail(e.target.value);
                                  if (resumeStatus) setResumeStatus(null);
                                }}
                              />
                              <button type="submit" className="transit-resume-btn">
                                Request resume
                              </button>
                            </form>
                            <span
                              className={`transit-resume-feedback${resumeStatus?.type === "error" ? " is-error" : ""}`}
                            >
                              {resumeStatus
                                ? resumeStatus.text
                                : "Company email required. No personal or school emails."}
                            </span>
                          </div>
                        ) : (
                          <div className="transit-m-expanded-desc">{s.desc}</div>
                        )}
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

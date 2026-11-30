import { useMemo, useRef, useState } from "react";
import usePageReveal from "../hooks/usePageReveal";
import { assetPath } from "../utils/paths";

const journeyItems = [
  {
    id: "waterloo",
    position: "4%",
    labelX: "42px",
    type: "education",
    date: "2020 - 2024",
    location: "Waterloo, Canada",
    title: "University of Waterloo",
    role: "GBDA",
    description:
      "This is where design became more than visuals for me. I learned to think across people, systems, media, and the messy space between an idea and something someone can actually use.",
    logoText: "University of Waterloo",
    major: true,
    align: "top",
    images: [
      {
        src: assetPath("/assets/about-waterfront.jpg"),
        alt: "Christal standing by the waterfront",
        caption: "A foundation in design, research, and digital media.",
      },
    ],
  },
  {
    id: "ntu",
    position: "35.1%",
    type: "education",
    date: "2022",
    location: "Singapore",
    title: "NTU Singapore",
    role: "Semester Abroad",
    description:
      "Living and studying in Singapore changed the way I looked at context. It made product thinking feel more cultural, more observant, and much less one-size-fits-all.",
    logoText: "NTU Singapore",
    major: true,
    align: "bottom",
    images: [
      {
        src: assetPath("/assets/websumit01.jpg"),
        alt: "",
        caption: "A chapter of studying, wandering, and paying closer attention.",
      },
      {
        src: assetPath("/assets/nus-annual-luncheon-v2.jpg"),
        alt: "",
        caption: "Learning outside my usual environment.",
      },
    ],
  },
  {
    id: "nus",
    position: "47.3%",
    labelY: "34px",
    type: "design",
    date: "May 2023",
    location: "Singapore",
    title: "NUS Singapore",
    role: "Design Research",
    description:
      "A research and design chapter that helped me translate messy observations into clearer product and communication systems.",
    logo: assetPath("/assets/nus-logo.svg"),
    logoText: "NUS Singapore",
    major: true,
    align: "top",
    images: [
      {
        src: assetPath("/assets/nus-dashboard-april-detail.png"),
        alt: "",
        caption: "Making institutional information easier to understand and act on.",
      },
    ],
  },
  {
    id: "mediresource",
    position: "50%",
    type: "design",
    date: "Jul 2023",
    location: "Toronto, Canada",
    title: "MediResource",
    role: "Product Design Intern",
    description:
      "A practical step into healthcare product work, where clarity mattered because the subject matter was personal, sensitive, and easy to make overwhelming.",
    logoText: "MediResource",
    major: true,
    align: "bottom",
    images: [
      {
        src: assetPath("/assets/thematic-analysis.webp"),
        alt: "",
        caption: "Turning scattered findings into product direction.",
      },
    ],
  },
  {
    id: "blue-guardian",
    position: "55.4%",
    type: "design",
    date: "Nov 2023",
    location: "Waterloo, Canada",
    title: "Blue Guardian",
    role: "Product Design",
    description:
      "A student product project about making AI support feel less intimidating. It helped me practice the balance between usefulness, trust, and emotional tone.",
    logoText: "Blue Guardian",
    major: false,
    align: "top",
    images: [
      {
        src: assetPath("/assets/blue-guardian-hover-light.png"),
        alt: "",
        caption: "Designing around reassurance, not just functionality.",
      },
      {
        src: assetPath("/assets/blue-guardian-instagram-01.png"),
        alt: "",
        caption: "Visual language for a gentler AI product.",
      },
    ],
  },
  {
    id: "sun-life",
    position: "58.1%",
    labelY: "34px",
    type: "pm",
    date: "Jan 2024",
    location: "Toronto, Canada",
    title: "Sun Life",
    role: "Product Management",
    description:
      "A product management chapter focused on turning needs, constraints, and business context into clearer next steps.",
    logoText: "Sun Life",
    major: true,
    align: "bottom",
    images: [
      {
        src: assetPath("/assets/blogs/03-cover-light.webp"),
        alt: "",
        caption: "Product thinking around needs, tradeoffs, and decision-making.",
      },
    ],
  },
  {
    id: "cdm",
    position: "85.1%",
    type: "education",
    date: "Sep 2025",
    location: "Vancouver, Canada",
    title: "Centre for Digital Media",
    role: "Master of Digital Media",
    description:
      "CDM brought design, technology, and business into the same room. It pushed me toward cross-functional product work and made collaboration feel like part of the craft.",
    logoText: "Centre for Digital Media",
    major: false,
    align: "top",
    images: [
      {
        src: assetPath("/assets/Design System.png"),
        alt: "",
        caption: "Systems thinking across design and product delivery.",
      },
    ],
  },
  {
    id: "accenture",
    position: "90.6%",
    type: "design",
    date: "Jan 2026",
    location: "Vancouver, Canada",
    title: "Accenture",
    role: "UX Consultant",
    description:
      "Consulting taught me to move between ambiguity and action quickly: understand the domain, name the constraint, and shape an experience that helps people decide.",
    logo: assetPath("/assets/accenture-logo.svg"),
    logoClass: "logo-invert",
    logoText: "Accenture",
    major: true,
    align: "bottom",
    images: [
      {
        src: assetPath("/assets/archive/accenture-cover-01 2.png"),
        alt: "",
        caption: "AI workflow exploration and experience framing.",
      },
      {
        src: assetPath("/assets/archive/accenture-hover 2.png"),
        alt: "",
        caption: "Interface details from the case archive.",
      },
    ],
  },
  {
    id: "ibm",
    position: "96%",
    type: "pm",
    date: "May 2026 - Now",
    location: "Toronto, Canada",
    title: "IBM",
    role: "Product Manager",
    description:
      "The current thread: AI product management, decision intelligence, and building tools that make complex business choices easier to understand and act on.",
    logo: assetPath("/assets/ibm-logo-blue-rgb.png"),
    logoText: "IBM",
    major: true,
    align: "top",
    images: [
      {
        src: assetPath("/assets/ibm-logo-blue-rgb.png"),
        alt: "",
        caption: "Current focus: AI product and decision intelligence.",
      },
    ],
  },
];

const journeyYearMarkers = [
  { label: "2020", position: "4%" },
  { label: "2022", position: "25.6%" },
  { label: "2024", position: "58.1%" },
  { label: "2026 / Now", position: "96%" },
];

const notes = [
  {
    title: "Semester in Singapore",
    description: "Heat, humidity, and lots of chicken rice.",
    href: "https://sage-rook-c0d.notion.site/Life-in-Singapore-be-like-dc92a1dba36d45399cfd8741c4ea8a07",
    coverLight: assetPath("/assets/blogs/01-cover-light.webp"),
    coverDark: assetPath("/assets/blogs/01-cover-dark.webp"),
    hoverLight: assetPath("/assets/blogs/01-hover-light.webp"),
    hoverDark: assetPath("/assets/blogs/01-hover-dark.webp"),
  },
  {
    title: "The 3D Era",
    description: "My messy attempt at learning 3D modeling.",
    href: "https://sage-rook-c0d.notion.site/Life-as-a-3D-Modelling-Beginner-34fac252ce46467483c644663921f222",
    coverLight: assetPath("/assets/blogs/02-cover-light.webp"),
    coverDark: assetPath("/assets/blogs/02-cover-dark.webp"),
    hoverLight: assetPath("/assets/blogs/02-hover-light.webp"),
    hoverDark: assetPath("/assets/blogs/02-hover-dark.webp"),
  },
  {
    title: "The Unofficial Bio",
    description: "Things that didn't make it to my resume.",
    href: "https://sage-rook-c0d.notion.site/a-little-bit-more-about-me-272ca89af24680f0a88bf8d910410048",
    coverLight: assetPath("/assets/blogs/03-cover-light.webp"),
    coverDark: assetPath("/assets/blogs/03-cover-dark.webp"),
    hoverLight: assetPath("/assets/blogs/03-hover-light.webp"),
    hoverDark: assetPath("/assets/blogs/03-hover-dark.webp"),
  },
];

export default function About() {
  const pageRef = useRef(null);
  const [activeJourneyId, setActiveJourneyId] = useState("waterloo");
  const activeJourney = journeyItems.find((item) => item.id === activeJourneyId) ?? journeyItems[0];
  const revealTargets = useMemo(
    () => [
      { selector: ".page-reveal-about-hero", delay: 0 },
      { selector: ".page-reveal-about-story", delay: 200 },
      { selector: ".page-reveal-about-journey", delay: 240 },
      { selector: ".page-reveal-about-notes", delay: 200 },
    ],
    [],
  );

  usePageReveal(pageRef, revealTargets);

  return (
    <section ref={pageRef} className="about-page">
      <header
        className="intro page-reveal-target page-reveal-grid page-reveal-about-hero"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
      >
        <h1>Hi! I&apos;m Christal ◡̈</h1>
        <p>From pixels to people, I build products with innovation and heart.</p>
      </header>

      <div
        className="about-story page-reveal-target page-reveal-grid page-reveal-about-story"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
      >
        <div className="about-copy">
          <p>
            I think good products start with paying attention — to people, to context, and to the little things.
          </p>
          <p>
            When things feel unclear, I slow down, ask questions, and help bring some order to the chaos. I
            like to map out the logic before jumping to conclusions, which helps me spot what users need and
            catch gaps the team might miss.
          </p>
          <p>
            When I&apos;m not building products, I&apos;m dancing in empty gyms, tripping over tennis balls,
            picking up golf, or filming vlogs I rarely edit. I&apos;m always chasing new hobbies, sometimes
            successfully, sometimes chaotically, but always with curiosity.
          </p>
        </div>

        <figure className="about-portrait">
          <img
            src={assetPath("/assets/about-waterfront.jpg")}
            alt="Christal standing by the waterfront"
            loading="eager"
            decoding="async"
          />
        </figure>
      </div>

      <section
        className="journey-section page-reveal-target page-reveal-grid page-reveal-about-journey"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
        aria-label="Career journey"
      >
        <div
          className="journey-map"
          role="tablist"
          aria-label="Career journey"
          style={{ "--journey-count": journeyItems.length }}
        >
          <div className="journey-line" aria-hidden="true"></div>
          <div className="journey-axis-years" aria-hidden="true">
            {journeyYearMarkers.map((marker) => (
              <span
                className="journey-axis-year"
                key={marker.label}
                style={{ "--year-position": marker.position }}
              >
                {marker.label}
              </span>
            ))}
          </div>
          {journeyItems.map((item) => (
            <button
              className={`journey-node ${item.major ? "is-major" : "is-secondary"} is-${item.align} type-${item.type} ${
                item.logo ? "has-logo" : "has-wordmark"
              } ${
                activeJourney.id === item.id ? "is-active" : ""
              }`}
              key={item.id}
              type="button"
              style={{
                "--node-position": item.position,
                "--label-x": item.labelX ?? "0px",
                "--label-y": item.labelY ?? "0px",
              }}
              role="tab"
              aria-selected={activeJourney.id === item.id}
              aria-controls="journey-story"
              onClick={() => setActiveJourneyId(item.id)}
            >
              <span className="journey-node-card">
                {item.logo ? (
                  <span className={`journey-logo ${item.logoClass ?? ""}`} aria-hidden="true">
                    <img src={item.logo} alt="" loading="lazy" decoding="async" />
                  </span>
                ) : null}
                <span className="journey-node-copy">
                  <strong>{item.title}</strong>
                  <small>{item.role}</small>
                </span>
              </span>
              <span className="journey-stem" aria-hidden="true"></span>
              <span className="journey-dot" aria-hidden="true"></span>
            </button>
          ))}
        </div>

        <article className="journey-story" id="journey-story" aria-live="polite" key={activeJourney.id}>
          <div className="journey-story-copy">
            <p className="journey-story-meta">
              {activeJourney.date} · {activeJourney.location}
            </p>
            <h3>{activeJourney.title}</h3>
            <p className="journey-story-role">{activeJourney.role}</p>
            <p>{activeJourney.description}</p>
          </div>

          <div className={`journey-artifacts journey-artifacts-${activeJourney.images.length}`}>
            {activeJourney.images.map((image) => (
              <figure className="journey-artifact" key={`${activeJourney.id}-${image.src}`}>
                <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                {image.caption ? <figcaption>{image.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </article>
      </section>

      <section
        className="blog-section page-reveal-target page-reveal-grid page-reveal-about-notes"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
        aria-labelledby="about-notes-title"
      >
        <h2 id="about-notes-title">My Blogs</h2>
        <p>Outside of work, I share thoughts on the things I build, life, and whatever else I am up to. You&apos;ll find some of them here!</p>

        <div className="blog-grid">
          {notes.map((note) => (
            <a
              key={note.title}
              className="blog-card"
              href={note.href}
              target="_blank"
              rel="noreferrer"
            >
              <div className="blog-cover" aria-hidden="true">
                <img className="blog-image blog-image-cover blog-image-light" src={note.coverLight} alt="" loading="eager" decoding="async" />
                <img className="blog-image blog-image-cover blog-image-dark" src={note.coverDark} alt="" loading="eager" decoding="async" />
                <img className="blog-image blog-image-hover blog-image-light" src={note.hoverLight} alt="" loading="eager" decoding="async" />
                <img className="blog-image blog-image-hover blog-image-dark" src={note.hoverDark} alt="" loading="eager" decoding="async" />
              </div>
              <h3>{note.title}</h3>
              <p>{note.description}</p>
            </a>
          ))}
        </div>
      </section>
    </section>
  );
}

import CaseLink from "../../components/CaseLink";
import { useMemo, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import ArrowIcon from "../../components/ArrowIcon";
import { FooterArrow, SpotifyIcon } from "../../components/CaseFooterIcons";
import useCaseSectionNavigation from "../../hooks/useCaseSectionNavigation";
import usePageReveal from "../../hooks/usePageReveal";
import DocumentReviewDemo from "../../components/ibm/DocumentReviewDemo";
import NestedDataDemo from "../../components/ibm/NestedDataDemo";
import "./Ibm.css";

export default function Ibm() {
  const pageRef = useRef(null);
  const { scrollRootRef, transition } = useOutletContext();
  const sectionLinks = useMemo(
    () => [
      { id: "overview", label: "Overview" },
      { id: "decision-01", label: "Lost in Layers" },
      { id: "results-review", label: "Results Overview", child: true },
      { id: "nested-data", label: "Level by Level", child: true },
      { id: "outcome", label: "The Outcome" },
      { id: "reflections", label: "Reflections" },
    ],
    [],
  );
  const revealTargets = useMemo(
    () => [
      { selector: ".page-reveal-case-intro", delay: 0 },
      { selector: ".page-reveal-case-nav", delay: 200 },
      { selector: ".page-reveal-case-study", delay: 200 },
    ],
    [],
  );
  const { activeSection, handleSectionNavigation } = useCaseSectionNavigation({
    pageRef,
    scrollRootRef,
    sectionLinks,
  });

  usePageReveal(pageRef, revealTargets, { revealKey: transition.routeKey });

  return (
    <main ref={pageRef} className="case-page ibm-page">
      <div
        className="case-intro-group page-reveal-target page-reveal-case-intro"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
      >
        <header className="intro case-hero">
          <h1>IBM, Decision Intelligence</h1>
          <p>Turn business policies into AI-authored decisions.</p>
        </header>

        <dl className="case-meta" aria-label="Project metadata">
          <div><dt>Role</dt><dd>Product Manager</dd></div>
          <div><dt>Team</dt><dd>IBM Business Automation, Decision Intelligence</dd></div>
          <div><dt>Timeline</dt><dd>May 2026 – Present</dd></div>
        </dl>
      </div>

      <nav
        className="case-nav page-reveal-target page-reveal-case-nav"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
        aria-label="Case study sections"
      >
        {sectionLinks.map(({ id, label, index, child }) => (
          <a
            key={id}
            className={`${child ? "case-nav-child " : ""}${activeSection === id ? "is-active" : ""}`.trim()}
            href={`#${id}`}
            aria-current={activeSection === id ? "location" : undefined}
            onClick={(event) => handleSectionNavigation(event, id)}
          >
            {index ? <span className="case-nav-index">{index}</span> : null}
            {child ? <span className="case-nav-index ibm-nav-arrow" aria-hidden="true">↳</span> : null}
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <article
        className="case-study page-reveal-target page-reveal-case-study"
        style={{ "--page-reveal-y": "200px", "--page-reveal-duration": "1000ms" }}
      >
        <section id="overview" className="case-section">
          <p>
            In May 2026, I joined{" "}
            <a
              className="case-inline-link"
              href="https://www.ibm.com/products/decision-intelligence"
              target="_blank"
              rel="noreferrer"
            >
              IBM’s Decision Intelligence team
              <ArrowIcon />
            </a>{" "}
            as a Product Manager Intern, working on enterprise software that helps business users build, test, and manage decision logic.
          </p>
          <p>
            Working with product and engineering teams, I helped deliver a new testing capability and explored 2 workflow improvements across Q3 and Q4 2026. Beyond delivery, I help shape what we build and how we bring it to market.
          </p>

          <figure className="case-video">
            <iframe
              src="https://www.youtube-nocookie.com/embed/KpjL5EXQ-Bo?playsinline=1&rel=0"
              title="IBM Decision Intelligence product overview"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            ></iframe>
          </figure>
          <a
            className="case-video-link"
            href="https://www.youtube.com/watch?v=KpjL5EXQ-Bo"
            target="_blank"
            rel="noreferrer"
          >
            <span className="case-video-link-flower" aria-hidden="true">✿</span>
            Watch full video
            <ArrowIcon />
          </a>
        </section>

        <section id="decision-01" className="case-section">
          <h2>Lost in the Layers</h2>
          <div className="ibm-testing-intro">
            <p>
              When banks update loan approval rules or insurers change claims criteria, they need to check that decisions still match expectations. Our testing feature lets users run these checks before putting changes into use.
            </p>
            <p>
              I helped deliver 2 workflow improvements across the Q3 and Q4 2026 releases.
            </p>
          </div>

          <div className="case-notice ibm-demo-disclosure">
            <p>
              Some details are under NDA. I’ve created conceptual prototypes to share the thinking behind the work.
            </p>
          </div>

          <h3 id="results-review" className="ibm-story-heading"><span aria-hidden="true">↳</span>Results in One Place</h3>
          <div className="ibm-results-intro">
            <p>
              After checking a batch of documents, users need to understand the overall result: what percentage is valid, what needs review, and what hasn’t been checked. They also need to quickly identify and navigate to documents that require attention.
            </p>
          </div>
          <DocumentReviewDemo />

          <p className="ibm-results-conclusion">
            The proposed approach resolved a key design blocker and gained alignment through 2 rounds of internal review, allowing the engineering team to move forward with implementation.
          </p>

          <div className="ibm-nested-case">
            <h3 id="nested-data" className="ibm-story-heading"><span aria-hidden="true">↳</span>One Level at a Time</h3>
            <p>
              When setting up a test, users need to choose which data field to check. As these fields are organized across multiple levels, finding the right one can be challenging.
            </p>
            <NestedDataDemo />
          </div>
          <p className="ibm-results-conclusion">
            Both improvements addressed the same underlying challenge: helping users navigate complex information without losing sight of what matters. One brought results into focus; the other made it easier to find the right field.
          </p>
        </section>

        {/* Retained for future reuse: Customer Research and AI Dashboard.
        <section id="decision-02" className="case-section">
          <p className="case-kicker">Highlight 02</p>
          <h2>Customer Validation</h2>
          <p className="case-source">Decision, supporting evidence, and visuals to be added.</p>
        </section>

        <section id="decision-03" className="case-section">
          <p className="case-kicker">Highlight 03</p>
          <h2>Feedback Dashboard</h2>
          <p className="case-source">Decision, supporting evidence, and visuals to be added.</p>
        </section>
        */}

        <section id="outcome" className="case-section case-outcome">
          <h2>The Outcome</h2>
          <p>
            The updated results overview shipped in October 2026 as part of IBM Decision Intelligence's business-led testing capabilities. Further improvements to assertion navigation are planned for the January 2027 release.
          </p>

          <div className="case-outcome-story" aria-label="IBM outcome story">
            <a
              className="case-outcome-feature"
              href="https://community.ibm.com/community/user/blogs/prince-maria-benziger/2026/10/21/ibm-decision-intelligence-saas-october-2026-release-update"
              target="_blank"
              rel="noreferrer"
              aria-label="Read the IBM Decision Intelligence October 2026 release announcement"
            >
              <span className="case-outcome-feature-label">PRODUCT RELEASE</span>
              <h3>Business-led Regression Testing with Faster Time to Value</h3>
              <p>IBM Community, October 2026</p>
              <span className="case-inline-link case-outcome-feature-cta">
                Read announcement
                <ArrowIcon />
              </span>
            </a>

            <div className="case-outcome-stats case-outcome-stats-stack" aria-label="IBM outcome metrics">
              <div>
                <strong>30+</strong>
                <span>enterprise customers with access to business-led testing</span>
              </div>
              <div>
                <strong>40%</strong>
                <span>estimated reduction in review time</span>
              </div>
            </div>
          </div>
        </section>

        <section id="reflections" className="case-section case-reflections">
          <h2>Reflections</h2>

          <div className="case-reflection">
            <div>
              <h3>Understand the logic before simplifying it.</h3>
              <p>
                Making a complex product easier to use starts with understanding how it works. Some options may seem unnecessary at first, but they exist to support specific business needs.
              </p>
            </div>
          </div>

          <div className="case-reflection">
            <div>
              <h3>Good information helps users take action.</h3>
              <p>
                When reviewing test results, users need more than a pass or fail. They need to know what requires attention, where to look, and what to do next.
              </p>
            </div>
          </div>

          <div className="case-reflection">
            <div>
              <h3>What to build and when to build it are different decisions.</h3>
              <p>
                An important improvement doesn't always belong in the next release. Smaller changes can address immediate needs while the team works toward a more complete solution.
              </p>
            </div>
          </div>
        </section>

        <div className="case-footer" aria-label="Case study footer">
          <CaseLink className="case-footer-link case-footer-link-prev" href="/projects/nus-iss/">
            <FooterArrow direction="left" />
            <span>NUS-ISS</span>
          </CaseLink>
          <p className="case-footer-meta">
            Last updated Nov 17 · Listening to{" "}
            <a
              className="case-footer-soundtrack"
              href="https://open.spotify.com/track/63gCdrDtZlt1PMIGrzYEqt"
              target="_blank"
              rel="noreferrer"
            >
              <span className="case-footer-soundtrack-title">연애의 조건 by 베스티</span>
            </a>
            <SpotifyIcon />
          </p>
          <CaseLink className="case-footer-link case-footer-link-next" href="/projects/wildlight/">
            <span>Wildlight</span>
            <FooterArrow />
          </CaseLink>
        </div>
      </article>
    </main>
  );
}

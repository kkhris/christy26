import CaseLink from "../../components/CaseLink";
import { useMemo, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import ArrowIcon from "../../components/ArrowIcon";
import { FooterArrow } from "../../components/CaseFooterIcons";
import useCaseSectionNavigation from "../../hooks/useCaseSectionNavigation";
import usePageReveal from "../../hooks/usePageReveal";
import DocumentReviewDemo from "../../components/ibm/DocumentReviewDemo";
import "./Ibm.css";

export default function Ibm() {
  const pageRef = useRef(null);
  const { scrollRootRef, transition } = useOutletContext();
  const sectionLinks = useMemo(
    () => [
      { id: "overview", label: "Overview" },
      { id: "decision-01", label: "Testing Experience", index: "01" },
      { id: "decision-02", label: "Customer Research", index: "02" },
      { id: "decision-03", label: "AI Dashboard", index: "03" },
      { id: "outcome", label: "Outcome" },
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
        {sectionLinks.map(({ id, label, index }) => (
          <a
            key={id}
            className={`${index ? "case-nav-child " : ""}${activeSection === id ? "is-active" : ""}`.trim()}
            href={`#${id}`}
            aria-current={activeSection === id ? "location" : undefined}
            onClick={(event) => handleSectionNavigation(event, id)}
          >
            {index ? <span className="case-nav-index">{index}</span> : null}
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
            Working with product and engineering teams, I’ve led delivery of a business-rule testing feature serving 30+ enterprise customers, reducing review time by 40%. My work spans product development, customer validation, and market positioning across multiple release cycles. 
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
          <p className="case-kicker">Highlight 01</p>
          <h2>Simplifying Business-Led Testing</h2>
          <div className="ibm-testing-intro">
            <p>
              Business users need to know what to check, what the results mean, and where to investigate. I clarified user needs and translated the team’s identified workflow issues into requirements and proposed solutions.
            </p>
            <p>
              My work focused on reviewing validation results and selecting nested data for validity checks. I used prototypes to work through both workflows with design and engineering.
            </p>
          </div>

          <div className="case-notice ibm-demo-disclosure">
            <p>
              The following conceptual prototypes use fictional data to illustrate the design approach. They do not represent IBM's actual product interface.
            </p>
          </div>

          <h3 className="ibm-story-heading"><span aria-hidden="true">↳</span>Separating Results from Investigation</h3>
          <p>
            The example below uses fictional documents and validity checks to illustrate how users can review results and investigate issues.
          </p>
          <DocumentReviewDemo label="Version A · Current design" simplifyCopy />
          <DocumentReviewDemo variant="b" label="Version B · Header removed" simplifyCopy />
        </section>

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

        <section id="outcome" className="case-section case-outcome">
          <h2>The Outcome</h2>
          <p className="case-source">Project outcomes to be added.</p>
        </section>

        <section id="reflections" className="case-section case-reflections">
          <h2>Reflections</h2>
          <p className="case-source">Learnings and reflections to be added.</p>
        </section>

        <div className="case-footer" aria-label="Case study footer">
          <CaseLink className="case-footer-link case-footer-link-prev" href="/projects/nus-iss/">
            <FooterArrow direction="left" />
            <span>NUS-ISS</span>
          </CaseLink>
          <p className="case-footer-meta">Case study in progress</p>
          <CaseLink className="case-footer-link case-footer-link-next" href="/projects/wildlight/">
            <span>Wildlight</span>
            <FooterArrow />
          </CaseLink>
        </div>
      </article>
    </main>
  );
}

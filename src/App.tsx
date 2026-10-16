import { Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { profile, projects, type VisualKind } from "./data/content";
import { glowMove } from "./lib";
import Nav from "./components/Nav";
import Glow from "./components/Glow";
import Reveal from "./components/Reveal";
import FlowCanvas from "./components/FlowCanvas";
import Visual from "./components/Visual";
import ProfilePhoto from "./components/ProfilePhoto";
import ProjectCard from "./components/ProjectCard";
import CopyEmail from "./components/CopyEmail";

const services: { title: string; text: string; visual: VisualKind }[] = [
  { title: "Web Development", visual: "dev", text: "Building web applications and backend functionality, with attention to application structure, APIs, data flow, and maintainable implementation." },
  { title: "Website Business Logic Testing", visual: "logic", text: "Examining application workflows and business rules to identify unexpected behavior, authorization gaps, workflow abuse, and inconsistencies between intended and actual functionality." },
  { title: "Secure Code Review", visual: "review", text: "Reviewing application code to identify potential security weaknesses, unsafe implementation patterns, flawed access-control decisions, and issues in authentication or data handling." },
];

function Hero() {
  const rm = useReducedMotion();
  const lines = ["I BUILD THE WEB.", "I TEST ITS LOGIC."];
  return (
    <section className="hero" id="top">
      <div className="wrap hero-in">
        <div>
          <Reveal><p className="avail"><span className="pulse" aria-hidden="true" />Open to projects and collaboration</p></Reveal>
          <h1 aria-label="I build the web. I test its logic.">
            {lines.map((l, i) => (
              <span className="line" key={l} aria-hidden="true">
                <motion.span className={i ? "grad" : ""} initial={rm ? false : { y: "115%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.15 + i * 0.14, ease: [0.2, 0.7, 0.2, 1] }}>{l}</motion.span>
              </span>
            ))}
          </h1>
          <Reveal delay={0.45}><p className="sub">Web Developer | Website Business Logic Testing | Secure Code Review</p></Reveal>
          <Reveal delay={0.55}><p className="lede">I build web applications and examine how their logic, workflows, and security controls behave under unexpected conditions. I focus on understanding applications beyond the surface — from implementation to potential weaknesses.</p></Reveal>
          <Reveal delay={0.65}>
            <div className="cta"><a className="btn primary" href="#projects">Explore My Work</a><a className="btn ghost" href="#contact">Contact Me</a></div>
          </Reveal>
        </div>
        <Reveal delay={0.4} className="viz">
          <FlowCanvas />
          <p className="legend"><span className="k exp" />Expected flow <span className="k odd" />Path that skips the role check</p>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <Glow />
      <div className="bg-grid" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <section className="section" id="about">
          <div className="wrap about">
            <Reveal><ProfilePhoto /></Reveal>
            <Reveal delay={0.1}>
              <h2>Beyond the Code</h2>
              <p>I'm a web developer who cares as much about how an application behaves as how it's built. Writing the code is one part of the job; the other is following a workflow end to end — how a sign-up becomes a session, how a reset token is issued and consumed, who is allowed to do what, and where that decision is actually enforced.</p>
              <p>I look at an application as a complete system. Its workflows connect, and the gaps between them are where unexpected behavior tends to live. Implementation decisions made early — in validation, access control, and data handling — shape how secure the result turns out to be, so I try to build and review with both views in mind.</p>
            </Reveal>
          </div>
        </section>
        <section className="section" id="work">
          <div className="wrap">
            <Reveal><h2>What I Do</h2></Reveal>
            <div className="services">
              {services.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.1}>
                  <article className={`card service s${i}`} onPointerMove={glowMove}>
                    <div className="thumb"><Visual kind={s.visual} /></div>
                    <h3>{s.title}</h3><p>{s.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section className="section" id="projects">
          <div className="wrap">
            <Reveal><h2>Selected Projects</h2></Reveal>
            <div className="projects">{projects.map((p, i) => <Reveal key={p.title} delay={i * 0.1}><ProjectCard p={p} /></Reveal>)}</div>
          </div>
        </section>
        <section className="section contact" id="contact">
          <div className="wrap">
            <Reveal>
              <Mail className="mail-ico" size={36} aria-hidden="true" />
              <h2>Let's Build Something Meaningful.</h2>
              <p className="lede">Have a project, technical opportunity, or collaboration in mind? Let's connect.</p>
              <a className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
              <div className="cta"><a className="btn primary" href={`mailto:${profile.email}`}>Send an email</a><CopyEmail /></div>
            </Reveal>
          </div>
        </section>
      </main>
      <footer className="foot"><div className="wrap">© {new Date().getFullYear()} {profile.name}</div></footer>
    </>
  );
}

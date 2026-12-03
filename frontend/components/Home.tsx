"use client";
import { useEffect, useRef } from 'react';
import { mountExperience } from '../lib/experience';

// Keep the scene mounted while the interaction controller handles motion and local analysis.
export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    return mountExperience(root.current, { ocr: async (file) => {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng');
      try { return (await worker.recognize(file)).data.text; }
      finally { await worker.terminate(); }
    }, serverReview: true });
  }, []);
  return <div ref={root}>
<a className={"skip-link"} href={"#scanner"}>Skip to scanner</a>


<div className={"cursor-orb"} id={"cursorOrb"}></div>


<div className={"page"}>
<div className={"topbar shell"}>
<div className={"brand"}><div className={"brand-badge"} aria-hidden={"true"}><svg viewBox="0 0 40 40" fill="none"><path d="M6 5H15L34 35H25Z" fill="white"/><path d="M25 5H34L15 35H6Z" fill="white"/></svg></div><span className="brand-wordmark">FraudX</span></div>
<nav className={"navlinks"}>
<a href={"#hero"}>Home</a>
<a href={"#signals"}>Signals</a>
<a href={"#scanner"}>X-Scan</a>
<a href={"#about"}>Why FraudX</a>
<a href={"#report"}>Get help</a></nav>
<div className="header-actions"><button className="login-btn" id="loginOpen" type="button">Log in <span aria-hidden="true">↗</span></button><button className={"menu-btn"} id={"menuOpen"} aria-label={"Open menu"} aria-expanded={"false"} aria-controls={"menuOverlay"} type={"button"}><span></span></button></div>
</div>
<div className={"shell frame"} id={"hero"}>
<section className={"hero"}>
<div className={"hero-left"}>
<div className={"eyebrow reveal"}>Digital fraud defence</div>
<h1 className={"headline reveal"}>
            Catch scams before they <span className={"accent"}>catch people.</span>
</h1>
<p className={"subcopy reveal"}>FraudX helps you inspect suspicious messages, UPI requests, phishing links, fake job offers and scam call transcripts before you act.</p>
<div className={"hero-actions reveal"}>
<a className={"primary"} href={"#scanner"}>Launch X-Scan <span>↗</span></a>
<button className={"secondary"} id={"playMotion"} aria-pressed={"false"} type={"button"}>Pause motion</button>
</div>
<div className={"stats reveal"}>
<div className={"stat"}><div className={"stat-value"}>6</div><div className={"stat-label"}>analysis modes including screenshot text, calls, jobs, links and payments.</div></div>
<div className={"stat"}><div className={"stat-value"}>Local</div><div className={"stat-label"}>Rule-based checks run on your device without uploading text.</div></div>
<div className={"stat"}><div className={"stat-value"}>Explain</div><div className={"stat-label"}>See the warning signs and practical steps before you decide.</div></div>
</div>
<div className={"mini-rail"}><div className={"scroll-dot"}>↓</div><span>Scroll to experience protection</span></div>
</div>
<div className={"hero-right"} aria-label={"Cinematic signal visualization"}>
<div className={"portrait-wrap"} id={"tiltCard"}>
<img src={"/portrait.webp"} alt={"A stationary portrait of a person checking a smartphone"} className={"portrait"} /><canvas className={"signal-canvas"} id={"signalCanvas"} aria-hidden={"true"}></canvas>



<div className={"glass-card"}>
<div>
<div className={"risk"}>Illustrated threat</div>
<strong>Suspicious UPI collect request</strong>
</div>
<div className={"glass-badge"}>Example signal</div>
</div>
</div>
</div>
</section>
<div className={"ticker"}>
<div className={"ticker-track"}>
<span>Fake UPI requests</span><span>WhatsApp scams</span><span>Phishing links</span><span>Fake job offers</span><span>Fraudulent calls</span><span>Safety-first analysis</span>
<span>Fake UPI requests</span><span>WhatsApp scams</span><span>Phishing links</span><span>Fake job offers</span><span>Fraudulent calls</span><span>Safety-first analysis</span>
</div>
</div>
<section className={"section reveal"} id={"signals"}>
<div className={"stack-grid"}>
<article className={"stack-card"}>
<div className={"tag"}>The tech / interactive</div>
<div className={"stack-title"} style={{"marginTop": "80px"}}>Threat <span className={"grad"}>signals</span> in motion</div>
<div className={"stack-footer"}>
<div className={"pill-row"}><div className={"pill"}>Wave overlays</div><div className={"pill"}>Realtime cues</div><div className={"pill"}>Cursor depth</div></div>
<a className={"arrow"} href={"#scanner"} aria-label={"Open scanner"}>↗</a>
</div>
</article>
<article className={"center-card"}>
<div className={"orbital"}></div>
<div className={"beam-vertical"}></div>
<div className="fx-stage" id="fxStage" aria-label="Animated illustration of fraud detection"><div className="fx-orbit orbit-one"/><div className="fx-orbit orbit-two"/><div className="fx-orbit orbit-three"/><div className="core-sphere"/><div className="fx-symbol" aria-hidden="true"><span>✳</span><span>⌁</span><span>✓</span></div></div><div className="fx-caption"><div className="fx-steps" aria-hidden="true"><i/><i/><i/></div><div id="fxTitle">01 / Intercept the signal</div><p id="fxDescription">Suspicious content enters the analysis flow.</p></div>
<div style={{"position": "absolute", "top": "20px", "left": "22px", "fontFamily": "Arial Black, Inter, sans-serif", "lineHeight": ".87", "fontSize": "3.3rem", "textTransform": "uppercase"}}>F<br />X</div>
<div style={{"position": "absolute", "bottom": "18px", "right": "18px", "width": "18px", "height": "18px", "background": "linear-gradient(135deg,var(--blue),var(--pink))", "clipPath": "polygon(0 0,100% 50%,0 100%)"}}></div>
</article>
<article className={"stack-card"}>
<div className={"tag"}>The experiments</div>
<div className={"stack-title"} style={{"marginTop": "80px"}}>Human-<span className={"grad"}>friendly</span> defence</div>
<div className={"stack-footer"}>
<div className={"pill-row"}><div className={"pill"}>Clear reasons</div><div className={"pill"}>Safe actions</div><div className={"pill"}>No jargon</div></div>
<a className={"arrow"} href={"#guide"} aria-label={"Read safety guide"}>↗</a>
</div>
</article>
</div>
</section>
<section className={"scanner-section reveal"} id={"scanner"}>
<div className={"panel"}>
<div className={"eyebrow"}>X-Scan / digital safety lab</div>
<h2 style={{"marginTop": "18px"}}>A scanner that explains why something feels wrong.</h2>
<p className={"panel-copy"}>Choose a threat type and paste suspicious content or load an example. Local checks look for warning patterns without visiting links. An optional server-side AI review can be configured separately.</p>
<div className={"tab-row"} id={"tabs"}></div>
<div className={"upload"} id={"uploadBox"} hidden><label className={"field-label"} htmlFor={"screenshotInput"}>Attach screenshot (PNG, JPEG or WebP, up to 8 MB)</label><input type={"file"} id={"screenshotInput"} accept={"image/png,image/jpeg,image/webp"} /><img id={"scanImage"} hidden alt={"Selected screenshot"} /><p className={"hint"} id={"ocrHint"}>Image stays on your device. Paste or type its visible text below for local analysis.</p><button type={"button"} className={"secondary"} id={"ocrButton"} hidden>Extract text locally</button></div><label className={"field-label"} htmlFor={"inputBox"}>Content to inspect</label><textarea className={"textarea"} id={"inputBox"} maxLength={12000} aria-label={"Suspicious content"} placeholder={"Paste suspicious content here (remove private details)\u2026"}></textarea>
<div id={"aiPanel"} className={"smart-ai-panel"} hidden>
  <label className={"ai-consent-label"} htmlFor={"aiConsent"}>
    <input type={"checkbox"} id={"aiConsent"} />
    <span>Include Gemini AI analysis</span>
  </label>
  <p className={"hint"}>
    AI analysis sends text to Google Gemini. Remove private information. Use synthetic examples only on the free tier.
  </p>
  <p id={"aiStatus"} role={"status"} aria-live={"polite"}></p>
  <button className={"secondary"} id={"aiBtn"} type={"button"} hidden>
    Retry AI review
  </button>
</div>
<div className={"action-row"}>
<button className={"primary"} id={"analyzeBtn"} type={"button"}>Analyse content</button>
<button className={"secondary"} id={"loadDemoBtn"} type={"button"}>Use example</button>
<button className={"secondary"} id={"clearBtn"} type={"button"}>Clear</button></div><p id={"scanStatus"} role={"status"} aria-live={"polite"}></p><p className={"hint"}>Never paste passwords, OTPs, PINs or card numbers. This is a warning indicator, not proof of safety or fraud.</p>
</div>
<aside className={"panel result-card"}>
<div className={"risk-meter"}>
<div className={"eyebrow"}>Warning index · not probability</div>
<div className={"meter-ring"}>
<svg viewBox={"0 0 120 120"} width={"180"} height={"180"} aria-hidden={"true"}>
<circle cx={"60"} cy={"60"} r={"52"} fill={"none"} stroke={"rgba(255,255,255,.08)"} strokeWidth={"8"} />
<circle id={"meterProgress"} cx={"60"} cy={"60"} r={"52"} fill={"none"} stroke={"url(#grad)"} strokeWidth={"8"} strokeLinecap={"round"} strokeDasharray={"326.7"} strokeDashoffset={"326.7"} />
<defs>
<linearGradient id={"grad"} x1={"0"} y1={"0"} x2={"1"} y2={"1"}>
<stop offset={"0%"} stopColor={"#2358ff"} />
<stop offset={"55%"} stopColor={"#8d36ff"} />
<stop offset={"100%"} stopColor={"#ff4dd8"} />
</linearGradient>
</defs>
</svg>
<div>
<div className={"score"} id={"scoreText"}>—</div>
<div className={"risk-label"} id={"riskText"}>Awaiting analysis</div>
</div>
</div>
</div>
<div className={"evidence"} id={"evidenceList"} aria-live={"polite"}></div>
</aside>
</section>
<section className={"section reveal"} id={"about"} style={{"paddingTop": "4px"}}>
<div className={"panel about-layout"} style={{"display": "grid", "gridTemplateColumns": "1.1fr .9fr", "gap": "18px", "alignItems": "start"}}>
<div>
<div className={"eyebrow"}>The mission</div>
<h2 style={{"marginTop": "18px"}}>Pause. Inspect. Make a safer decision.</h2>
<p className={"panel-copy"}>FraudX makes common fraud patterns easier to understand. Its local checks explain what triggered a warning and what to verify next. It is not a bank, law enforcement service or guarantee of safety.</p>
</div>
<div style={{"display": "grid", "gap": "12px"}}>
<div className={"evidence-item"}><strong>Private by default</strong>Local checks do not send or save your content.</div>
<div className={"evidence-item"}><strong>Human-first evidence</strong>Review the warning indicators instead of relying on a single score.</div>
<div className={"evidence-item"}><strong>Verify independently</strong>Use an official app or number you obtain yourself. Never follow a suspicious link.</div>
</div>
</div>
</section>
<section className={"section reveal"} id={"guide"}><div className={"panel"}><div className={"eyebrow"}>01 / Safety guide</div><h2 className={"section-title"} style={{"marginTop": "18px"}}>Three steps before you trust.</h2><div className={"detail-grid"}><article className={"detail-card"}><span className={"step-num"}>01</span><h3>Stop and inspect</h3><p>Don't click a link, transfer money or share credentials under pressure. Take a screenshot if safe.</p></article><article className={"detail-card"}><span className={"step-num"}>02</span><h3>Check the signals</h3><p>Use X-Scan to identify suspicious language, visible URL structures and payment instructions.</p></article><article className={"detail-card"}><span className={"step-num"}>03</span><h3>Verify the source</h3><p>Contact the bank, employer or organisation using a number or website you find independently.</p></article></div></div></section><section className={"section reveal"} id={"report"}><div className={"panel report-panel"}><div><div className={"eyebrow"}>02 / Emergency support · India</div><h2 className={"section-title"} style={{"marginTop": "18px"}}>Already lost money?</h2><p className={"panel-copy"}>Contact your bank or payment provider immediately. Report financial cyber fraud to 1930 and preserve transaction IDs, messages and screenshots. FraudX does not file a complaint on your behalf.</p></div><div id={"aiPanel"} className={"smart-ai-panel"} hidden>
  <label className={"ai-consent-label"} htmlFor={"aiConsent"}>
    <input type={"checkbox"} id={"aiConsent"} />
    <span>Include Gemini AI analysis</span>
  </label>
  <p className={"hint"}>
    AI analysis sends text to Google Gemini. Remove private information. Use synthetic examples only on the free tier.
  </p>
  <p id={"aiStatus"} role={"status"} aria-live={"polite"}></p>
  <button className={"secondary"} id={"aiBtn"} type={"button"} hidden>
    Retry AI review
  </button>
</div>
<div className={"action-row"}><a className={"primary"} href={"tel:1930"}>Call 1930 ↗</a><a className={"secondary"} href={"https://cybercrime.gov.in/"} target={"_blank"} rel={"noopener noreferrer"}>Official reporting portal ↗</a></div></div></section><section className={"section reveal"} id={"faq"}><div className={"panel"}><div className={"eyebrow"}>03 / Questions</div><h2 className={"section-title"} style={{"marginTop": "18px"}}>Know the limits.</h2><details className={"faq-item"}><summary>Does a low warning index mean a message is safe?</summary><p>No. Local checks detect only supported patterns. Verify the sender independently even if no strong indicators appear.</p></details><details className={"faq-item"}><summary>Does FraudX open suspicious links?</summary><p>No. The local URL scanner inspects the visible string and does not contact the destination.</p></details><details className={"faq-item"}><summary>Are screenshots or messages saved?</summary><p>Local checks and screenshot previews stay in the browser session. An optional AI review sends redacted text only when explicitly requested.</p></details><details className={"faq-item"}><summary>Can FraudX recover stolen money?</summary><p>No. Contact your payment provider and the official reporting service promptly.</p></details></div></section><footer className={"footer"}><span>FRAUDX / Digital safety for everyone</span><a href={"#hero"}>Back to top ↑</a><a href={"#faq"}>Privacy &amp; limitations</a></footer></div>
</div>


<div className={"menu-overlay"} id={"menuOverlay"} aria-hidden={"true"} role={"dialog"} aria-modal={"true"} aria-label={"Site navigation"}>
<div className={"menu-left"}>
<div className={"brand"}><div className={"brand-badge"} aria-hidden={"true"}><svg viewBox="0 0 40 40" fill="none"><path d="M6 5H15L34 35H25Z" fill="white"/><path d="M25 5H34L15 35H6Z" fill="white"/></svg></div><span className="brand-wordmark">FraudX</span></div>
<div className={"ghost-title"}>FRAUDX</div>
</div>
<div className={"menu-right"}>
<button className={"circle-btn menu-close"} id={"menuClose"} aria-label={"Close menu"} type={"button"}>×</button>
<div className={"menu-list"}>
<a className={"menu-link"} href={"#hero"}>Home <small>01</small></a>
<a className={"menu-link"} href={"#signals"}>Signals <small>02</small></a>
<a className={"menu-link"} href={"#scanner"}>X-Scan <small>03</small></a>
<a className={"menu-link"} href={"#about"}>About <small>04</small></a>
<a className={"menu-link"} href={"#guide"}>Safety guide <small>05</small></a><a className={"menu-link"} href={"#report"}>Get help <small>06</small></a></div>
<button className="secondary menu-login" id="menuLogin" type="button">Log in / Create account ↗</button><div className={"menu-thumb"}><img src={"/portrait.webp"} alt={"FraudX portrait preview"} /></div>
<div className={"menu-foot"}>
<div className={"socials"}><span>Privacy first</span><span>Digital safety</span></div>
<div className={"little-figure"}></div>
</div>
</div>
</div>

<dialog id="authDialog" className="auth-dialog" aria-labelledby="authTitle"><div className="auth-head"><div className="brand"><div className="brand-badge" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M6 5H15L34 35H25Z M25 5H34L15 35H6Z" fill="white"/></svg></div>FraudX</div><button className="circle-btn" id="authClose" type="button" aria-label="Close account dialog">×</button></div><h2 id="authTitle">Welcome back.</h2><p className="hint" id="authHint">Sign in to your FraudX account. Guest scanning stays available.</p><form id="authForm"><label className="field-label" htmlFor="authEmail">Email</label><input id="authEmail" type="email" autoComplete="email" required maxLength={254}/><label className="field-label" htmlFor="authPassword">Password</label><input id="authPassword" type="password" autoComplete="current-password" required maxLength={128}/><button className="primary" id="authSubmit" type="submit">Log in</button></form><button className="auth-switch" id="authSwitch" type="button">New to FraudX? Create account</button><button className="secondary" id="authLogout" type="button" hidden>Log out</button><p id="authStatus" role="status" aria-live="polite"/></dialog>
</div>;
}

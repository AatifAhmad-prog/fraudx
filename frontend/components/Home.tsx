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
<a className="skip-link" href={"#scanner"}>Skip to scanner</a>


<div className="cursor-orb" id={"cursorOrb"}></div>


<div className="page">
<div className="topbar shell">
<div className="brand signature">Fraud<i>X</i></div>
<nav className="navlinks">
<a href={"#hero"}>Home</a>
<a href={"#signals"}>Signals</a>
<a href={"#scanner"}>X-Scan</a>
<a href={"#about"}>Why FraudX</a>
<a href={"#report"}>Get help</a></nav>
<div className="header-actions"><button className="login-btn" id="loginOpen" type="button">Log in <span aria-hidden="true">↗</span></button><button className="menu-btn" id={"menuOpen"} aria-label={"Open menu"} aria-expanded={"false"} aria-controls={"menuOverlay"} type={"button"}><span></span></button></div>
</div>
<div className="shell frame" id={"hero"}>
<section className="hero cover">
<div className="hero-right"><div className="portrait-wrap" id="tiltCard"><img className="portrait" src="/portrait.webp" alt="A woman examines a message on her phone" /><canvas className="signal-canvas" id="signalCanvas" aria-hidden="true"></canvas></div></div>
<div className="cover-copy"><p className="cover-kicker">FraudX / Digital defence</p><h1>Behind every<br/><em>message.</em></h1><p>Before you tap, pay, or reply, inspect the signals hidden in a suspicious message.</p><div className="hero-actions"><a className="primary" href="#scanner">Open X-Scan ↗</a></div></div>
<div className="intercept"><small>INTERCEPTED / EXAMPLE</small><span id="sampleLine">“Approve this request to receive your refund.”</span></div></section>
<div className="ticker">
<div className="ticker-track">
<span>Fake UPI requests</span><span>WhatsApp scams</span><span>Phishing links</span><span>Fake job offers</span><span>Fraudulent calls</span><span>Safety-first analysis</span>
<span>Fake UPI requests</span><span>WhatsApp scams</span><span>Phishing links</span><span>Fake job offers</span><span>Fraudulent calls</span><span>Safety-first analysis</span>
</div>
</div>
<section className="section reveal" id={"signals"}>
<div className="signal-gallery"><h2>Signal gallery</h2><div className="signal-cases"><button type="button" className="flip-card" aria-label="Payment trap: show case" aria-expanded="false"><span className="flip-body"><span className="flip-front"><small>01 / UPI REQUEST</small><img className="case-photo" src="/payment.webp" alt="" loading="lazy" /><b>Payment trap ↗</b></span><span className="flip-back" aria-hidden="true"><small>Payment trap</small><q>Approve this request to receive a refund.</q><span>A collect request asks you to authorise a payment.</span><small>↶ Return</small></span></span></button><button type="button" className="flip-card" aria-label="Identity bait: show case" aria-expanded="false"><span className="flip-body"><span className="flip-front"><small>02 / ACCOUNT ALERT</small><img className="case-photo" src="/identity.webp" alt="" loading="lazy" /><b>Identity bait ↗</b></span><span className="flip-back" aria-hidden="true"><small>Identity bait</small><q>Share your login code to restore access.</q><span>A one-time code can give someone access to your account.</span><small>↶ Return</small></span></span></button><button type="button" className="flip-card" aria-label="Job lure: show case" aria-expanded="false"><span className="flip-body"><span className="flip-front"><small>03 / RECRUITMENT</small><img className="case-photo" src="/recruitment.webp" alt="" loading="lazy" /><b>Job lure ↗</b></span><span className="flip-back" aria-hidden="true"><small>Job lure</small><q>Pay a refundable fee to reserve your role.</q><span>Verify the recruiter through the employer’s published contact details.</span><small>↶ Return</small></span></span></button></div></div>
<div className="flow-strip"><div><small>HOW X-SCAN WORKS</small><h2>From signal<br/>to evidence.</h2><a href="#scanner">Inspect content ↗</a>　<a href="#guide">Safety guide ↗</a></div><article className="case-reader" id="fxStage" aria-label="Example analysis of a refund request">
<header><small>X-SCAN / CASE REPLAY</small><span>UPI refund</span></header>
<div className="case-scenes">
<div className="case-scene"><small>Incoming message</small><blockquote>“Approve the collect request to receive your refund.”</blockquote></div>
<div className="case-scene"><small>Language inspection</small><p><mark>Receive a refund</mark><br/>asks you to<br/><strong>approve a payment.</strong></p></div>
<div className="case-scene"><small>Direction of funds</small><div className="fund-route"><b>Your account</b><i></i><b>Requester</b></div><p>Approval sends money out.</p></div></div>
<footer><div className="fx-steps"><i></i><i></i><i></i></div><strong id="fxTitle">01 / Read the request</strong><p id="fxDescription">Start with what the sender promises.</p></footer></article></div></section>
<section className="scanner-section reveal" id={"scanner"}>
<div className="panel">
<h2>X-Scan</h2>
<p className="panel-copy">Select a format, then paste your content or try a sample.</p>
<div className="tab-row" id={"tabs"}></div>
<div className="upload" id={"uploadBox"} hidden><label className="field-label" htmlFor={"screenshotInput"}>Attach screenshot (PNG, JPEG or WebP, up to 8 MB)</label><input type={"file"} id={"screenshotInput"} accept={"image/png,image/jpeg,image/webp"} /><img id={"scanImage"} hidden alt={"Selected screenshot"} /><p className="hint" id={"ocrHint"}>Image stays on your device. Paste or type its visible text below for local analysis.</p><button type={"button"} className="secondary" id={"ocrButton"} hidden>Extract text locally</button></div><label className="field-label" htmlFor={"inputBox"}>Content to inspect</label><textarea className="textarea" id={"inputBox"} maxLength={12000} aria-label={"Suspicious content"} placeholder={"Paste suspicious content here (remove private details)\u2026"}></textarea>
<div id={"aiPanel"} className="smart-ai-panel" hidden>
  <label className="ai-consent-label" htmlFor={"aiConsent"}>
    <input type={"checkbox"} id={"aiConsent"} />
    <span>Include Gemini AI analysis</span>
  </label>
  <p className="hint">
    AI analysis sends text to Google Gemini. Remove private information. Use synthetic examples only on the free tier.
  </p>
  <p id={"aiStatus"} role={"status"} aria-live={"polite"}></p>
  <button className="secondary" id={"aiBtn"} type={"button"} hidden>
    Retry AI review
  </button>
</div>
<div className="action-row">
<button className="primary" id={"analyzeBtn"} type={"button"}>Analyse content</button>
<button className="secondary" id={"loadDemoBtn"} type={"button"}>Use example</button>
<button className="secondary" id={"clearBtn"} type={"button"}>Clear</button></div><p id={"scanStatus"} role={"status"} aria-live={"polite"}></p><p className="hint">Never paste passwords, OTPs, PINs or card numbers. This is a warning indicator, not proof of safety or fraud.</p>
</div>
<aside className="panel result-card"><img className="slip-art" src="/payment.webp" alt="" />
<div className="risk-meter">
<div className="eyebrow">Local warning index · not probability</div>
<div className="meter-ring">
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
<div className="score" id={"scoreText"}>—</div>
<div className="risk-label" id={"riskText"}>Awaiting analysis</div>
</div>
</div>
</div>
<div className="evidence" id={"evidenceList"} aria-live={"polite"}></div>
</aside>
</section>
<section className="section reveal" id={"about"} style={{"paddingTop": "4px"}}>
<div className="panel about-layout" style={{"display": "grid", "gridTemplateColumns": "1.1fr .9fr", "gap": "18px", "alignItems": "start"}}>
<div>
<div className="eyebrow">The mission</div>
<h2 style={{"marginTop": "18px"}}>Pause. Inspect. Make a safer decision.</h2>
<p className="panel-copy">FraudX makes common fraud patterns easier to understand. Its local checks explain what triggered a warning and what to verify next. It is not a bank, law enforcement service or guarantee of safety.</p>
</div>
<div style={{"display": "grid", "gap": "12px"}}>
<div className="evidence-item"><strong>Private by default</strong>Local checks do not send or save your content.</div>
<div className="evidence-item"><strong>Human-first evidence</strong>Review the warning indicators instead of relying on a single score.</div>
<div className="evidence-item"><strong>Verify independently</strong>Use an official app or number you obtain yourself. Never follow a suspicious link.</div>
</div>
</div>
</section>
<section className="section reveal" id={"guide"}><div className="panel"><div className="eyebrow">01 / Safety guide</div><h2 className="section-title" style={{"marginTop": "18px"}}>Three steps before you trust.</h2><div className="detail-grid"><article className="detail-card"><span className="step-num">01</span><h3>Stop and inspect</h3><p>Don't click a link, transfer money or share credentials under pressure. Take a screenshot if safe.</p></article><article className="detail-card"><span className="step-num">02</span><h3>Check the signals</h3><p>Use X-Scan to identify suspicious language, visible URL structures and payment instructions.</p></article><article className="detail-card"><span className="step-num">03</span><h3>Verify the source</h3><p>Contact the bank, employer or organisation using a number or website you find independently.</p></article></div></div></section><section className="section reveal" id={"report"}><div className="panel report-panel"><div><div className="eyebrow">02 / Emergency support · India</div><h2 className="section-title" style={{"marginTop": "18px"}}>Already lost money?</h2><p className="panel-copy">Contact your bank or payment provider immediately. Report financial cyber fraud to 1930 and preserve transaction IDs, messages and screenshots. FraudX does not file a complaint on your behalf.</p></div><div id={"aiPanel"} className="smart-ai-panel" hidden>
  <label className="ai-consent-label" htmlFor={"aiConsent"}>
    <input type={"checkbox"} id={"aiConsent"} />
    <span>Include Gemini AI analysis</span>
  </label>
  <p className="hint">
    AI analysis sends text to Google Gemini. Remove private information. Use synthetic examples only on the free tier.
  </p>
  <p id={"aiStatus"} role={"status"} aria-live={"polite"}></p>
  <button className="secondary" id={"aiBtn"} type={"button"} hidden>
    Retry AI review
  </button>
</div>
<div className="action-row"><a className="primary" href={"tel:1930"}>Call 1930 ↗</a><a className="secondary" href={"https://cybercrime.gov.in/"} target={"_blank"} rel={"noopener noreferrer"}>Official reporting portal ↗</a></div></div></section><section className="section reveal" id={"faq"}><div className="panel"><div className="eyebrow">03 / Questions</div><h2 className="section-title" style={{"marginTop": "18px"}}>Know the limits.</h2><details className="faq-item"><summary>Does a low warning index mean a message is safe?</summary><p>No. Local checks detect only supported patterns. Verify the sender independently even if no strong indicators appear.</p></details><details className="faq-item"><summary>Does FraudX open suspicious links?</summary><p>No. The local URL scanner inspects the visible string and does not contact the destination.</p></details><details className="faq-item"><summary>Are screenshots or messages saved?</summary><p>Local checks and screenshot previews stay in the browser session. An optional AI review sends redacted text only when explicitly requested.</p></details><details className="faq-item"><summary>Can FraudX recover stolen money?</summary><p>No. Contact your payment provider and the official reporting service promptly.</p></details></div></section><footer className="footer"><span><span className="brand signature">Fraud<i>X</i></span> / Digital safety for everyone</span><a href={"#hero"}>Back to top ↑</a><a href={"#faq"}>Privacy &amp; limitations</a></footer></div>
</div>


<div className="menu-overlay" id={"menuOverlay"} aria-hidden={"true"} role={"dialog"} aria-modal={"true"} aria-label={"Site navigation"}>
<div className="menu-left">
<div className="brand signature">Fraud<i>X</i></div>
<div className="ghost-title">Fraud<i>X</i></div>
</div>
<div className="menu-right">
<button className="circle-btn menu-close" id={"menuClose"} aria-label={"Close menu"} type={"button"}>×</button>
<div className="menu-list">
<a className="menu-link" href={"#hero"}>Home <small>01</small></a>
<a className="menu-link" href={"#signals"}>Signals <small>02</small></a>
<a className="menu-link" href={"#scanner"}>X-Scan <small>03</small></a>
<a className="menu-link" href={"#about"}>About <small>04</small></a>
<a className="menu-link" href={"#guide"}>Safety guide <small>05</small></a><a className="menu-link" href={"#report"}>Get help <small>06</small></a></div>
<button className="secondary menu-login" id="menuLogin" type="button">Log in / Create account ↗</button><div className="menu-thumb"><img src={"/portrait.webp"} alt={"FraudX portrait preview"} /></div>
<div className="menu-foot">
<div className="socials"><span>Privacy first</span><span>Digital safety</span></div>
<div className="little-figure"></div>
</div>
</div>
</div>

<dialog id="authDialog" className="auth-dialog" aria-labelledby="authTitle"><div className="auth-head"><span className="brand signature">Fraud<i>X</i></span><button className="circle-btn" id="authClose" type="button" aria-label="Close account dialog">×</button></div><h2 id="authTitle">Welcome back.</h2><p className="hint" id="authHint">Sign in to your FraudX account. Guest scanning stays available.</p><form id="authForm"><label className="field-label" htmlFor="authEmail">Email</label><input id="authEmail" type="email" autoComplete="email" required maxLength={254}/><label className="field-label" htmlFor="authPassword">Password</label><input id="authPassword" type="password" autoComplete="current-password" required maxLength={128}/><button className="primary" id="authSubmit" type="submit">Log in</button></form><button className="auth-switch" id="authSwitch" type="button">New to FraudX? Create account</button><button className="secondary" id="authLogout" type="button" hidden>Log out</button><p id="authStatus" role="status" aria-live="polite"/></dialog>
</div>;
}

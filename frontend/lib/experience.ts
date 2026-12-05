import { analyse, modes, type Mode } from './scanner';

type Options = { ocr?: (file: File) => Promise<string>; serverReview?: boolean };

// Illuminate pixels sampled from the refractions already present in the portrait.
export function startSignalField(canvas: HTMLCanvasElement, isPaused: () => boolean) {
  const ctx = canvas.getContext('2d');
  const portrait = canvas.parentElement?.querySelector<HTMLImageElement>('.portrait');
  if (!ctx || !portrait) return () => {};
  const mask = new Image();
  mask.src = 'data:image/webp;base64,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';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, previous = 0, elapsed = 0, dirty = true, visible = true;
  const resize = new ResizeObserver(() => { dirty = true; });
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  visibility.observe(canvas);
  mask.onload = () => { dirty = true; };
  function render(now: number) {
    const active = visible && !document.hidden && !reduced.matches && !isPaused();
    if (active && previous) elapsed += Math.min(60, now - previous);
    previous = now;
    if ((dirty || active) && mask.naturalWidth && portrait!.naturalWidth) {
      const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio, 1.6);
      if (dirty) { canvas.width = Math.round(w*d); canvas.height = Math.round(h*d); }
      dirty = false;
      const scale = Math.max(w / portrait!.naturalWidth, h / portrait!.naturalHeight);
      const iw = portrait!.naturalWidth * scale, ih = portrait!.naturalHeight * scale;
      const [px,py] = getComputedStyle(portrait!).objectPosition.split(' ').map(value => parseFloat(value)/100);
      ctx!.setTransform(d,0,0,d,0,0);
      ctx!.clearRect(0,0,w,h);
      ctx!.translate((w-iw)*px,(h-ih)*py);
      ctx!.scale(iw,ih);
      ctx!.drawImage(mask,0,0,1,1);
      // The advancing crest travels leftward from the handset to the cheek.
      const crest = 1.10 - (elapsed % 2300)/2300 * .59;
      const pulse = ctx!.createLinearGradient(crest-.095,0,crest+.095,0);
      pulse.addColorStop(0,'transparent'); pulse.addColorStop(.5,'white'); pulse.addColorStop(1,'transparent');
      ctx!.globalCompositeOperation='destination-in'; ctx!.fillStyle=pulse; ctx!.fillRect(0,0,1,1);
      ctx!.globalCompositeOperation='source-over';
      ctx!.save(); ctx!.translate(.947,.698); ctx!.rotate(.39); ctx!.scale(.029,.16);
      const glow=ctx!.createRadialGradient(0,0,0,0,0,1);
      glow.addColorStop(0,'rgba(255,49,67,.29)');glow.addColorStop(.53,'rgba(255,43,64,.13)');glow.addColorStop(1,'rgba(255,35,48,0)');
      ctx!.fillStyle=glow;ctx!.fillRect(-1,-1,2,2);ctx!.restore();
    }
    frame=requestAnimationFrame(render);
  }
  frame=requestAnimationFrame(render);
  return () => { cancelAnimationFrame(frame);resize.disconnect();visibility.disconnect();mask.onload=null; };
}

export function mountExperience(root: HTMLElement, options: Options = {}) {
  const get=<T extends HTMLElement>(id:string)=>root.querySelector<T>('#'+id)!;
  const listeners=new AbortController();const signal=listeners.signal;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=preference.matches;
  let disposed=false;
  const syncPreference=()=>{paused=preference.matches;root.classList.toggle('motion-paused',paused);};
  syncPreference();
  preference.addEventListener('change',syncPreference,{signal});
  const cover=root.querySelector<HTMLElement>('.cover')!;
  cover.addEventListener('pointermove',event=>{
    if(paused || event.pointerType!=='mouse')return;
    const rect=cover.getBoundingClientRect();
    cover.style.setProperty('--portrait-offset', (10*(event.clientX-rect.left)/rect.width-5)+'px');
  },{signal});
  const cards = Array.from(root.querySelectorAll<HTMLButtonElement>('.flip-card'));
  for (const card of cards) {
    card.addEventListener('click', () => {
      const opening = card.getAttribute('aria-expanded') !== 'true';
      for (const item of cards) {
        const expanded = item === card && opening;
        item.setAttribute('aria-expanded', String(expanded));
        const front = item.querySelector('.flip-front')!;
        const back = item.querySelector('.flip-back')!;
        front.setAttribute('aria-hidden', String(expanded));
        back.setAttribute('aria-hidden', String(!expanded));
        item.setAttribute('aria-label', back.querySelector('small')!.textContent + (expanded ? ': return to artwork' : ': show case'));
      }
    }, {signal});
  }
  // Hide on downward scroll and restore when the reader reverses direction.
  const header=root.querySelector<HTMLElement>('.topbar')!;let anchorY=window.scrollY;
  window.addEventListener('scroll',()=>{const y=Math.max(0,window.scrollY);if(y<70){header.classList.remove('is-hidden');anchorY=y;}else if(y-anchorY>14){header.classList.add('is-hidden');anchorY=y;}else if(anchorY-y>12){header.classList.remove('is-hidden');anchorY=y;}},{signal,passive:true});
  const fx=get('fxStage');const stages=[['01 / Read the request','Start with what the sender promises.'],['02 / Compare the actions','The promised refund conflicts with the requested payment.'],['03 / Verify the direction','Review the debit in your UPI app before acting.']];let stage=0;
  const sampleLines=['“Approve this request to receive your refund.”','“Share your login code to restore access.”','“Pay a deposit to reserve your role.”']; 
  const setStage=()=>{const sample=get('sampleLine');sample.textContent=sampleLines[stage];if(!paused)sample.animate([{opacity:.3},{opacity:1}],{duration:480});fx.dataset.stage=String(stage);get('fxTitle').textContent=stages[stage][0];get('fxDescription').textContent=stages[stage][1];root.querySelectorAll('.fx-steps i').forEach((el,i)=>el.classList.toggle('active',i===stage));};setStage();
  const stageTimer=window.setInterval(()=>{if(!paused&&!document.hidden){stage=(stage+1)%stages.length;setStage();}},3800);
  const stopField=startSignalField(get<HTMLCanvasElement>('signalCanvas'),()=>paused);
  const cursor=get('cursorOrb');root.addEventListener('pointermove',e=>{if(!paused&&e.pointerType==='mouse')cursor.style.transform=`translate(${e.clientX-120}px, ${e.clientY-120}px)`;},{signal});
  const overlay=get('menuOverlay'),open=get<HTMLButtonElement>('menuOpen'),close=get<HTMLButtonElement>('menuClose');const page=root.querySelector<HTMLElement>('.page')!;
  function setMenu(value:boolean){overlay.classList.toggle('open',value);overlay.setAttribute('aria-hidden',String(!value));overlay.inert=!value;open.setAttribute('aria-expanded',String(value));page.inert=value;document.body.style.overflow=value?'hidden':'';if(value)requestAnimationFrame(()=>{if(overlay.classList.contains('open'))close.focus();});else open.focus();}
  overlay.inert=true;open.addEventListener('click',()=>setMenu(true),{signal});close.addEventListener('click',()=>setMenu(false),{signal});
  overlay.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false),{signal}));
  document.addEventListener('keydown',e=>{if(!overlay.classList.contains('open'))return;if(e.key==='Escape'){e.preventDefault();setMenu(false);}if(e.key==='Tab'){const items=Array.from(overlay.querySelectorAll<HTMLElement>('a,button'));const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},{signal});
  // Account controls share the same dialog in the live site and offline preview.
  const dialog=get<HTMLDialogElement>('authDialog'),form=get<HTMLFormElement>('authForm'),email=get<HTMLInputElement>('authEmail'),password=get<HTMLInputElement>('authPassword'),submit=get<HTMLButtonElement>('authSubmit'),swap=get<HTMLButtonElement>('authSwitch'),logout=get<HTMLButtonElement>('authLogout'),authStatus=get('authStatus'),login=get<HTMLButtonElement>('loginOpen');
  let authConfigured=false,accountEmail='',register=false,authBusy=false;
  let authProblem='Authentication configuration has not been checked yet.';
  function renderAuth(){
    root.dispatchEvent(new Event('fraudx-account-change'));

    get('authTitle').textContent=accountEmail?'Your account':register?'Create account.':'Welcome back.';
    get('authHint').textContent=accountEmail?`Signed in as ${accountEmail}. Guest scanning is always available.`:'Sign in to your FraudX account. Guest scanning stays available.';
    form.hidden=Boolean(accountEmail);swap.hidden=Boolean(accountEmail);logout.hidden=!accountEmail;
    // Configuration checks must never lock the email and password fields.
    email.disabled=false;password.disabled=false;submit.disabled=authBusy;swap.disabled=authBusy;
    submit.textContent=register?'Create account':'Log in';password.autocomplete=register?'new-password':'current-password';password.minLength=register?8:1;
    swap.textContent=register?'Already registered? Log in':'New to FraudX? Create account';
    login.textContent=accountEmail?'Account ↗':'Log in ↗';get('menuLogin').textContent=accountEmail?'Your account ↗':'Log in / Create account ↗';
  }
  async function refreshAuth(){
    if(!options.serverReview){authProblem='Offline preview: run the Next.js app to create an account.';return;}
    try{
      const r=await fetch('/api/auth',{signal,cache:'no-store'});
      if(!r.ok)throw new Error('Authentication status request failed');
      const d=await r.json();
      if(typeof d.configured!=='boolean')throw new Error('Invalid authentication status');
      authConfigured=d.configured;accountEmail=typeof d.email==='string'?d.email:'';
      authProblem=authConfigured?'':'Supabase is not configured. Check SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in frontend/.env.local, then restart the server.';
    }catch{authConfigured=false;authProblem='Cannot reach the authentication API. Check /api/health and the Next.js terminal.';}
    if(!disposed)renderAuth();
  }
  function openAuth(){
    register=false;renderAuth();authStatus.textContent=authConfigured?'':authProblem;
    dialog.showModal();if(!accountEmail)email.focus();
    if(!authBusy)void refreshAuth().then(()=>{if(!disposed&&dialog.open&&!authBusy)authStatus.textContent=authConfigured?'':authProblem;});
  }
  login.addEventListener('click',openAuth,{signal});
  get('menuLogin').addEventListener('click',()=>{setMenu(false);openAuth();},{signal});
  get('authClose').addEventListener('click',()=>dialog.close(),{signal});
  dialog.addEventListener('close',()=>{password.value='';},{signal});
  swap.addEventListener('click',()=>{if(authBusy)return;register=!register;authStatus.textContent=authConfigured?'':authProblem;renderAuth();email.focus();},{signal});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(authBusy)return;
    authBusy=true;renderAuth();authStatus.textContent='Connecting securely…';
    try{
      if(!authConfigured)await refreshAuth();
      if(!authConfigured){authStatus.textContent=authProblem;return;}
      if(accountEmail){authStatus.textContent='Already signed in.';return;}
      const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:register?'signup':'login',email:email.value,password:password.value}),signal});
      const d=await r.json();if(!r.ok)throw new Error(d.error||'Unable to sign in.');
      password.value='';
      if(d.email){accountEmail=d.email;renderAuth();authStatus.textContent='Signed in successfully. Reload the page to enable configured AI review.';}
      else{register=false;renderAuth();authStatus.textContent='Check your email to confirm your account, then return to log in.';}
    }catch(e){authStatus.textContent=e instanceof Error?e.message:'Connection failed.';}
    finally{authBusy=false;if(!disposed)renderAuth();}
  },{signal});
  logout.addEventListener('click',async()=>{try{const r=await fetch('/api/auth',{method:'DELETE',signal});if(!r.ok)throw new Error();accountEmail='';renderAuth();authStatus.textContent='Signed out.';root.querySelector<HTMLElement>('#aiPanel')!.hidden=true;revision++;if(aiConsent)aiConsent.checked=false;}catch{authStatus.textContent='Could not sign out. Please retry.';}},{signal});renderAuth();void refreshAuth();
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.07});root.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  const input=get<HTMLTextAreaElement>('inputBox'),tabs=get('tabs'),evidence=get('evidenceList'),status=get('scanStatus'),score=get('scoreText'),risk=get('riskText');const meter=root.querySelector<SVGCircleElement>('#meterProgress')!;
  const upload=get('uploadBox'),fileInput=get<HTMLInputElement>('screenshotInput'),img=get<HTMLImageElement>('scanImage'),ocrBtn=get<HTMLButtonElement>('ocrButton'),ocrHint=get('ocrHint');
  let current:Mode|'image'='message',imageUrl:string|undefined,revision=0;
  const types=[...modes,{id:'image' as const,label:'Screenshot',sample:'',placeholder:'Paste the extracted screenshot text here…'}];
  const aiPanel=get('aiPanel'),aiStatus=get('aiStatus'),aiBtn=get<HTMLButtonElement>('aiBtn');
  const aiConsent = root.querySelector<HTMLInputElement>('#aiConsent');
  const analyseButton = get<HTMLButtonElement>('analyzeBtn');

  if (aiConsent) {
    aiConsent.checked = false;
    aiConsent.addEventListener('change', () => {
      if (!aiConsent.checked) aiBtn.hidden = true;
    }, { signal });
  }

  function setStatus(message:string,error=false){status.textContent=message;status.classList.toggle('error',error);}
  function addFinding(label:string,detail:string,excerpt?:string){const el=document.createElement('div');el.className='evidence-item';const title=document.createElement('strong');title.textContent=label;el.append(title,document.createTextNode(detail));if(excerpt){const link=document.createElement('button');link.type='button';link.className='inspect-phrase';link.textContent='Show matching text ↗';link.onclick=()=>{const start=input.value.indexOf(excerpt);if(start>=0){input.focus();input.setSelectionRange(start,start+excerpt.length);}};el.append(link);}evidence.append(el);}
  function clearResult(){delete root.querySelector<HTMLElement>('.result-card')!.dataset.ready;revision++;aiBtn.hidden=true;score.textContent='—';risk.textContent='Awaiting analysis';meter.style.strokeDashoffset='326.7';evidence.replaceChildren();setStatus('');aiStatus.textContent='';}
  function clearImage(){if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=undefined;img.removeAttribute('src');img.hidden=true;fileInput.value='';}
  function selectMode(id:typeof current){current=id;input.value='';input.placeholder=types.find(t=>t.id===id)!.placeholder;upload.hidden=id!=='image';if(id!=='image')clearImage();clearResult();renderTabs();}
  function renderTabs(){tabs.replaceChildren();for(const m of types){const b=document.createElement('button');b.type='button';b.className='tab'+(m.id===current?' active':'');b.textContent=m.label;b.setAttribute('aria-pressed',String(m.id===current));b.addEventListener('click',()=>selectMode(m.id),{signal});tabs.append(b);}}
  function runScan(){clearResult();const content=input.value.trim();if(!content){setStatus('Enter or extract some text before analysing.',true);input.focus();return;}if(content.length>12000){setStatus('Please use 12,000 characters or fewer.',true);return;}try{const r=analyse(current==='image'?'message':current,content);root.querySelector<HTMLElement>('.result-card')!.dataset.ready='true';score.textContent=String(r.score);risk.textContent=r.level;meter.style.transition=paused?'none':'stroke-dashoffset .7s ease';meter.style.strokeDashoffset=String(326.7*(1-r.score/100));for(const f of r.findings)addFinding(f.label,f.detail,f.excerpt);if(!r.findings.length)addFinding('No strong indicators found','This does not establish that the content is safe.');addFinding('Recommended action',r.action);setStatus('Local checks complete. No content was uploaded.');return true;}catch(e){setStatus(e instanceof Error?e.message:'Unable to analyse content.',true);}}
  renderTabs();analyseButton.addEventListener('click',()=>{if(runScan() && aiConsent?.checked && !aiPanel.hidden && !aiBtn.disabled){aiBtn.click();}},{signal});get('loadDemoBtn').addEventListener('click',()=>{input.value=current==='image'?modes[0].sample:types.find(m=>m.id===current)!.sample;clearResult();},{signal});get('clearBtn').addEventListener('click',()=>{input.value='';clearImage();clearResult();},{signal});input.addEventListener('input',clearResult,{signal});
  fileInput.addEventListener('change',()=>{if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=undefined;img.hidden=true;const f=fileInput.files?.[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024){fileInput.value='';setStatus('Choose a supported image smaller than 8 MB.',true);return;}imageUrl=URL.createObjectURL(f);img.src=imageUrl;img.hidden=false;clearResult();},{signal});
  if(options.ocr){ocrBtn.hidden=false;ocrHint.textContent='OCR runs locally in your browser. The first extraction may download the English recognition model; the image itself is not uploaded.';ocrBtn.addEventListener('click',async()=>{const f=fileInput.files?.[0];if(!f){setStatus('Choose a screenshot first.',true);return;}const rev=revision;ocrBtn.disabled=true;setStatus('Extracting text locally…');try{const text=await options.ocr!(f);if(disposed||rev!==revision)return;input.value=text.slice(0,12000);clearResult();setStatus('Review the extracted text and remove private details before analysing.');}catch{if(!disposed&&rev===revision)setStatus('Text extraction failed. You can paste the visible text manually.',true);}finally{ocrBtn.disabled=false;}},{signal});}
  if(options.serverReview){fetch('/api/status',{signal}).then(r=>r.ok?r.json():null).then(data=>{if(!disposed&&data?.aiEnabled)aiPanel.hidden=false;}).catch(()=>{});aiBtn.addEventListener('click',async()=>{if(!aiConsent?.checked || aiPanel.hidden || aiBtn.disabled)return;if(!input.value.trim()){setStatus('Enter text first.',true);return;}const rev=revision;aiBtn.disabled=true;aiBtn.hidden=true;analyseButton.disabled=true;setStatus('Local checks complete. AI review requested with your consent.');aiStatus.textContent='Gemini AI is analysing your content…';try{const response=await fetch('/api/analyse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:current==='image'?'message':current,text:input.value}),signal});const data=await response.json();if(!response.ok)throw new Error(data.error||'AI review unavailable');if(disposed||rev!==revision)return;evidence.querySelectorAll('.ai-review-simple').forEach(el => el.remove());

const card = document.createElement('div');
card.className = 'evidence-item ai-review-simple';

const title = document.createElement('strong');
title.textContent = 'FraudX AI Analysis';
card.append(title);

const clean = String(data.review ?? '')
  .replace(/\*\*/g, '')
  .replace(/^#{1,6}\s*/gm, '')
  .trim();

const fields = new Map<string, string>();
let active = '';

for (const line of clean.split(/\r?\n/)) {
  const match = line.match(/^(Risk|Scam type|Why|Action):\s*(.*)$/i);

  if (match) {
    active = match[1].toLowerCase();
    fields.set(active, match[2]);
  } else if (active && line.trim()) {
    fields.set(active, (fields.get(active) || '') + ' ' + line.trim());
  }
}

function addSection(label: string, value: string) {
  const section = document.createElement('div');
  section.className = 'ai-review-section';

  const heading = document.createElement('strong');
  heading.textContent = label;

  const detail = document.createElement('p');
  detail.textContent = value;

  section.append(heading, detail);
  card.append(section);
}

const risk = fields.get('risk');

if (risk && fields.get('why') && fields.get('action')) {
  const verdict = document.createElement('div');
  verdict.className = 'ai-risk';

  if (risk.toLowerCase() === 'high risk') {
    verdict.classList.add('ai-risk-high');
  }

  verdict.textContent = risk;
  card.append(verdict);

  addSection('Suspected scam type', fields.get('scam type') || 'Uncertain');

  addSection('Why is it suspicious?', fields.get('why')!.replace(/;\s*/g, '\n'));

  addSection('What should you do?', fields.get('action')!);
} else {
  addSection('AI assessment', clean);
}

const note = document.createElement('small');
note.textContent = 'AI-generated assessment. Independently verify.';
card.append(note);

evidence.append(card);aiStatus.textContent='AI review complete. Independently verify any advice.';}catch(e){if(!disposed&&rev===revision){aiStatus.textContent=e instanceof Error?e.message:'AI review unavailable.';aiBtn.hidden=!aiConsent?.checked;}}finally{aiBtn.disabled=false;analyseButton.disabled=false;}},{signal});}

  // Private scan history stores assessment metadata only.
  if(options.serverReview){
    const saveButton = document.createElement('button');
    const historyButton = document.createElement('button');
    const historyDialog = document.createElement('dialog');
    const historyStatus = document.createElement('p');
    const historyList = document.createElement('div');
    const stats = document.createElement('div');
    const closeButton = document.createElement('button');
    const heading = document.createElement('h2');

    let savedRevision = -1;
    let historyAccount = accountEmail;
    let historyVersion = 0;

    saveButton.className = 'secondary';
    saveButton.type = 'button';
    saveButton.textContent = 'Save scan';

    historyButton.className = 'secondary';
    historyButton.type = 'button';
    historyButton.textContent = 'Scan history';

    get('analyzeBtn').parentElement?.append(
      saveButton, historyButton
    );

    historyDialog.className = 'auth-dialog history-dialog';
    historyDialog.setAttribute('aria-label', 'Private scan history');

    heading.textContent = 'Your scan history';
    closeButton.className = 'secondary';
    closeButton.textContent = 'Close';
    closeButton.type = 'button';

    historyStatus.setAttribute('role', 'status');
    historyList.className = 'history-list';
    stats.className = 'history-stats';

    historyDialog.append(
      heading, historyStatus, stats, historyList, closeButton
    );


    root.append(historyDialog);

    // Remove dynamically created controls when the page unmounts.
    signal.addEventListener('abort', () => {
      historyVersion++;
      saveButton.remove();
      historyButton.remove();

      if (historyDialog.open) {
        historyDialog.close();
      }

      historyDialog.remove();
    }, { once: true });


    closeButton.onclick = () => historyDialog.close();

    root.addEventListener('fraudx-account-change', () => {
      if(historyAccount !== accountEmail){
        historyAccount = accountEmail;
        historyVersion++;
        savedRevision = -1;
        historyDialog.close();
        historyList.replaceChildren();
        stats.replaceChildren();
        historyStatus.textContent = '';
      }
    }, {signal});

    async function historyRequest(
      method = 'GET',
      body?: unknown,
      id?: string
    ){
      const response = await fetch(
        '/api/history' + (id ? '?id=' + encodeURIComponent(id) : ''),
        {
          method,
          headers: {'Content-Type':'application/json'},
          body: body === undefined ? undefined : JSON.stringify(body),
          signal,
          cache: 'no-store'
        }
      );

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.error || 'History request failed.');
      }

      return data;
    }

    const names: Record<string,string> = {
      message:'Messages',
      link:'Links',
      payment:'UPI & payments',
      job:'Job offers',
      call:'Calls',
      image:'Screenshot'
    };

    async function loadHistory(){
      const version = ++historyVersion;

      historyStatus.textContent = 'Loading history...';
      historyList.replaceChildren();
      stats.replaceChildren();

      try {
        const data = await historyRequest();

        if(disposed || version !== historyVersion) return;

        const scans = Array.isArray(data.scans) ? data.scans : [];

        stats.textContent =
          scans.length + ' recent saved scans | ' +
          scans.filter((s: { ai_risk: string | null }) => s.ai_risk === 'High risk').length +
          ' high AI risk';

        historyStatus.textContent = scans.length
          ? 'Showing up to 50 latest saved scans.'
          : 'No saved scans yet.';

        for(const scan of scans){
          const row = document.createElement('div');
          row.className = 'evidence-item';

          const title = document.createElement('strong');
          title.textContent = names[scan.mode] || 'Scan';

          const detail = document.createElement('p');
          detail.textContent =
            'Local score: ' +
            (scan.score === null ? 'Not available' : scan.score + '/100') +
            ' | AI: ' + (scan.ai_risk || 'Not recorded');

          const date = document.createElement('small');
          date.textContent = new Date(scan.created_at).toLocaleString();

          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'secondary';
          remove.textContent = 'Delete';

          remove.onclick = async () => {
            if(!window.confirm('Delete this saved scan?')) return;

            remove.disabled = true;

            try {
              await historyRequest('DELETE', undefined, scan.id);
              if(version === historyVersion) await loadHistory();
            } catch(error) {
              if(version === historyVersion){
                historyStatus.textContent =
                  error instanceof Error ? error.message : 'Delete failed.';
              }
              remove.disabled = false;
            }
          };

          row.append(title, detail, date, remove);
          historyList.append(row);
        }

      } catch(error){
        if(version === historyVersion){
          historyStatus.textContent =
            error instanceof Error ? error.message : 'History unavailable.';
        }
      }
    }

    saveButton.onclick = async () => {
      if(!accountEmail){
        openAuth();
        return;
      }

      if(saveButton.disabled || savedRevision === revision){
        setStatus('This scan is already saved or is being saved.');
        return;
      }

      if(aiBtn.disabled){
        setStatus('Wait for AI analysis to finish before saving.');
        return;
      }

      const value = score.textContent?.trim() || '';

      const localScore = /^\\d{1,3}$/.test(value)
        ? Number(value) : null;

      const aiValue = evidence.querySelector('.ai-risk')
        ?.textContent?.trim().toLowerCase();

      const aiRisk = aiValue === 'high risk' ? 'High risk'
        : aiValue === 'use caution' ? 'Use caution'
        : aiValue === 'no strong indicators' ? 'No strong indicators'
        : null;

      if(localScore === null && aiRisk === null){
        setStatus('Complete an analysis before saving.', true);
        return;
      }

      const rev = revision;
      const owner = accountEmail;

      saveButton.disabled = true;

      try {
        await historyRequest('POST', {
          mode: current,
          score: localScore,
          ai_risk: aiRisk
        });

        if(rev === revision && owner === accountEmail){
          savedRevision = rev;
          setStatus('Scan summary saved securely to your history.');
        }

      } catch(error){
        if(rev === revision && owner === accountEmail){
          setStatus(
            error instanceof Error ? error.message : 'Save failed.',
            true
          );
        }

      } finally {
        saveButton.disabled = false;
      }
    };

    historyButton.onclick = () => {
      if(!accountEmail){
        openAuth();
        return;
      }

      historyDialog.showModal();
      void loadHistory();
    };
  }


  // Assistant and authenticated AI availability.
  if(options.serverReview){

    const consent = root.querySelector<HTMLInputElement>('#aiConsent');

    const availability = document.createElement('p');
    availability.className = 'hint';
    aiPanel.prepend(availability);

    let availabilityVersion = 0;

    async function updateAvailability(){
      const version = ++availabilityVersion;

      try {
        const response = await fetch('/api/status', {
          signal, cache:'no-store'
        });

        const data = response.ok ? await response.json() : null;

        if(disposed || version !== availabilityVersion) return;

        aiPanel.hidden = false;

        const enabled = data?.aiEnabled === true;

        if(consent){
          consent.disabled = !enabled;
          if(!enabled) consent.checked = false;
        }

        if(!enabled) aiBtn.hidden = true;

        availability.textContent = enabled
          ? ''
          : 'Sign in with an active session to enable AI analysis.';

      } catch {
        if(disposed || version !== availabilityVersion) return;

        aiPanel.hidden = false;

        if(consent){
          consent.disabled = true;
          consent.checked = false;
        }

        availability.textContent = 'AI availability could not be checked.';
      }
    }

    root.addEventListener('fraudx-account-change', () => {
      queueMicrotask(() => {
        if(!disposed) void updateAvailability();
      });
    }, {signal});

    window.addEventListener('focus', () => {
      void updateAvailability();
    }, {signal});

    void updateAvailability();

    const launch = document.createElement('button');
    launch.type = 'button';
    launch.className = 'fraudx-assistant-launch';
    launch.textContent = 'AI Assistant';

    const assistant = document.createElement('dialog');
    assistant.id = 'fraudxAssistantDialog';
    assistant.className = 'auth-dialog fraudx-assistant-dialog';
    assistant.setAttribute('aria-label','FraudX AI Assistant');

    assistant.innerHTML = `
      <div class="assistant-header">
        <div>
          <div class="eyebrow">FRAUDX INTELLIGENCE</div>
          <h2>AI Assistant</h2>
        </div>
        <button type="button" class="secondary"
          data-assistant-close>Close</button>
      </div>

      <div class="assistant-messages" aria-live="polite"></div>

      <form class="assistant-form">
        <textarea class="textarea" maxlength="1500"
          required aria-label="Cybersecurity question"
          placeholder="Ask a digital safety question..."></textarea>

        <label class="ai-consent-label">
          <input type="checkbox" required />
          Send my question to Gemini
        </label>

        <p class="hint">
          Use synthetic examples on the free tier.
          Never include personal or financial details.
        </p>

        <button class="primary" type="submit">Send question</button>
        <button class="secondary" type="button"
          data-assistant-clear>Clear chat</button>

        <p class="hint" data-assistant-status role="status"></p>
      </form>
    `;

    root.append(launch, assistant);

    const messages = assistant.querySelector<HTMLElement>(
      '.assistant-messages'
    )!;

    const chatForm = assistant.querySelector<HTMLFormElement>('form')!;
    const question = chatForm.querySelector<HTMLTextAreaElement>('textarea')!;
    const permission = chatForm.querySelector<HTMLInputElement>('input')!;

    const send = chatForm.querySelector<HTMLButtonElement>(
      'button[type="submit"]'
    )!;

    const chatStatus = assistant.querySelector<HTMLElement>(
      '[data-assistant-status]'
    )!;

    let chatVersion = 0;
    let chatAccount = accountEmail;

    function message(role:string, text:string){
      const item = document.createElement('div');
      item.className = 'assistant-message ' + role;
      item.textContent = text;
      messages.append(item);
      messages.scrollTop = messages.scrollHeight;
    }

    function clearChat(){
      chatVersion++;
      messages.replaceChildren();
      question.value = '';
      permission.checked = false;
      chatStatus.textContent = '';
      message('bot','Hello! Ask me about scams, phishing, suspicious payments or online safety.');
    }

    clearChat();

    launch.onclick = () => {
      if(!accountEmail){
        openAuth();
        return;
      }

      if(!assistant.open) assistant.showModal();
      question.focus();
    };

    assistant.querySelector<HTMLButtonElement>(
      '[data-assistant-close]'
    )!.onclick = () => assistant.close();

    assistant.querySelector<HTMLButtonElement>(
      '[data-assistant-clear]'
    )!.onclick = clearChat;

    root.addEventListener('fraudx-account-change', () => {
      if(chatAccount !== accountEmail){
        chatAccount = accountEmail;
        clearChat();
        if(assistant.open) assistant.close();
      }
    }, {signal});

    chatForm.addEventListener('submit', async event => {
      event.preventDefault();

      const text = question.value.trim();

      if(!text || !permission.checked || send.disabled) return;

      const version = chatVersion;

      message('user',text);

      question.value = '';
      permission.checked = false;
      send.disabled = true;
      chatStatus.textContent = 'Gemini is responding...';

      try {
        const response = await fetch('/api/assistant', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            question:text,
            consent:true
          }),
          signal
        });

        const data = await response.json();

        if(disposed || version !== chatVersion) return;

        if(!response.ok){
          throw new Error(data.error || 'Assistant unavailable.');
        }

        message('bot',String(data.reply).replace(/\\*\\*/g,''));
        chatStatus.textContent =
          'AI-generated guidance. Independently verify.';

      } catch(error) {
        if(!disposed && version === chatVersion){
          chatStatus.textContent = error instanceof Error
            ? error.message
            : 'Unable to connect to Gemini.';
        }

      } finally {
        send.disabled = false;
      }
    }, {signal});

    signal.addEventListener('abort', () => {
      chatVersion++;
      availabilityVersion++;
      launch.remove();
      availability.remove();
      if(assistant.open) assistant.close();
      assistant.remove();
    }, {once:true});
  }

  return ()=>{disposed=true;listeners.abort();clearInterval(stageTimer);stopField();io.disconnect();clearImage();document.body.style.overflow='';};
}

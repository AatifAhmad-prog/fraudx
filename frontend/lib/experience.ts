import { analyse, modes, type Mode } from './scanner';

type Options = { ocr?: (file: File) => Promise<string>; serverReview?: boolean };

// Draw moving light along curved paths. The photo underneath never moves.
export function startSignalField(canvas: HTMLCanvasElement, isPaused: () => boolean) {
  const ctx = canvas.getContext('2d'); if (!ctx) return () => {};
  let w=1,h=1,frame=0,t=0,last=0,visible=true,dirty=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=42; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const sparks=Array.from({length:520},()=>({x:rand(),y:rand(),z:rand(),phase:rand()*Math.PI*2,speed:.1+rand()*.45}));
  const resize=()=>{const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const d=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);dirty=true;};
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;dirty=true;});io.observe(canvas);
  // Broad translucent filaments, narrower highlights and moving particles create depth.
  function ribbon(u:number, i:number, time:number) {
    const spread=(i-14)/14; const envelope=.35+.65*Math.sin(Math.PI*u);
    return h*(.78-.115*u + .052*Math.sin(u*6.2-time*.72) + .026*Math.sin(u*11+time*.48) + spread*(.046+.022*Math.sin(u*8-time*.5))*envelope);
  }
  function draw(time:number){
    ctx!.clearRect(0,0,w,h);ctx!.globalCompositeOperation='screen';
    // The glow is registered to the source image's face, including object-fit cropping.
    const image=canvas.parentElement?.querySelector<HTMLImageElement>('.portrait');
    if(image?.naturalWidth){const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)*1.03;
      const faceX=w-(1-.747)*image.naturalWidth*scale,faceY=h*.5+(.466-.5)*image.naturalHeight*scale;
      const radius=image.naturalWidth*scale*.105, pulse=.065+.19*(.5+.5*Math.sin(time*1.65));
      ctx!.save();ctx!.translate(faceX,faceY);ctx!.scale(1,1.2);const red=ctx!.createRadialGradient(0,0,0,0,0,radius);red.addColorStop(0,`rgba(255,31,74,${pulse})`);red.addColorStop(.48,`rgba(255,15,61,${pulse*.54})`);red.addColorStop(1,'rgba(255,0,50,0)');ctx!.fillStyle=red;ctx!.fillRect(-radius,-radius,radius*2,radius*2);ctx!.restore();}
    ctx!.globalCompositeOperation='lighter';
    // Soft volumetric light gives the moving strands an atmospheric base.
    for(const i of [7,14,21]){const glow=ctx!.createLinearGradient(0,0,w,0);glow.addColorStop(0,'rgba(35,88,255,0)');glow.addColorStop(.25,'rgba(86,70,255,.06)');glow.addColorStop(.53,'rgba(255,68,155,.15)');glow.addColorStop(.83,'rgba(96,179,255,.17)');glow.addColorStop(1,'rgba(70,90,255,0)');ctx!.beginPath();for(let k=0;k<=80;k++){const u=k/80,y=ribbon(u,i,time);k===0?ctx!.moveTo(0,y):ctx!.lineTo(w*u,y);}ctx!.strokeStyle=glow;ctx!.globalAlpha=.75;ctx!.lineWidth=15;ctx!.shadowColor='#7063ff';ctx!.shadowBlur=14;ctx!.stroke();ctx!.shadowBlur=0;}
    for(let i=0;i<29;i++){
      const grad=ctx!.createLinearGradient(0,0,w,0);const band=(i-14)/14; const opacity=.12+.24*(1-Math.abs(band));
      grad.addColorStop(0,'rgba(53,85,255,0)');grad.addColorStop(.17,`rgba(66,100,255,${opacity*.4})`);grad.addColorStop(.47,i%4<2?`rgba(255,57,150,${opacity})`:`rgba(115,102,255,${opacity})`);grad.addColorStop(.77,`rgba(125,192,255,${opacity*1.2})`);grad.addColorStop(.96,'rgba(176,212,255,.12)');grad.addColorStop(1,'rgba(88,119,255,0)');
      ctx!.beginPath();for(let k=0;k<=100;k++){const u=k/100,y=ribbon(u,i,time);k===0?ctx!.moveTo(0,y):ctx!.lineTo(w*u,y);}
      ctx!.strokeStyle=grad;ctx!.lineWidth=i%7===0?12:2.2;ctx!.globalAlpha=i%7===0?.46:.64;ctx!.stroke();
      if(i%3===0){ctx!.lineWidth=.75;ctx!.globalAlpha=.85;ctx!.stroke();}
    }
    // Tiny lights travel along the ribbons or drift across the body silhouette.
    for(const s of sparks){const u=(s.x+time*s.speed*.085)%1;let x:number,y:number;
      if(s.z<.64){x=w*u;y=ribbon(u,Math.floor(s.y*28),time)+(s.y-.5)*h*.035;}
      else{x=w*(.12+u*.88);const shoulder=.40+.09*Math.pow(Math.abs(u-.52)*2,1.5);y=h*(shoulder+s.y*.43)+Math.sin(time*.85+s.phase)*h*.016;}
      const flicker=.24+.76*Math.pow(.5+.5*Math.sin(time*(1+s.speed*3)+s.phase),3);ctx!.globalAlpha=flicker*Math.sin(Math.PI*u)*(s.z<.64?.9:.58);ctx!.fillStyle=s.z<.23?'#ff83d6':s.z<.74?'#a9cfff':'#f2e9ff';ctx!.beginPath();ctx!.arc(x,y,.3+s.speed*1.6,0,Math.PI*2);ctx!.fill();
    }
    ctx!.globalAlpha=1;ctx!.globalCompositeOperation='source-over';
  }
  const tick=(now:number)=>{const dt=Math.min(.05,(now-(last||now))/1000);last=now;const active=visible&&!document.hidden&&!isPaused()&&!reduced.matches;if(active)t+=dt;if(dirty||active){draw(t);dirty=false;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();};
}

export function mountExperience(root: HTMLElement, options: Options = {}) {
  const get=<T extends HTMLElement>(id:string)=>root.querySelector<T>('#'+id)!;
  const listeners=new AbortController();const signal=listeners.signal;
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;let disposed=false;
  const motion=get<HTMLButtonElement>('playMotion');
  const syncMotion=()=>{root.classList.toggle('motion-paused',paused);motion.textContent=paused?'Resume motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));};syncMotion();
  motion.addEventListener('click',()=>{paused=!paused;syncMotion();},{signal});
  // Hide on downward scroll and restore when the reader reverses direction.
  const header=root.querySelector<HTMLElement>('.topbar')!;let anchorY=window.scrollY;
  window.addEventListener('scroll',()=>{const y=Math.max(0,window.scrollY);if(y<70){header.classList.remove('is-hidden');anchorY=y;}else if(y-anchorY>14){header.classList.add('is-hidden');anchorY=y;}else if(anchorY-y>12){header.classList.remove('is-hidden');anchorY=y;}},{signal,passive:true});
  const fx=get('fxStage');const stages=[['01 / Intercept the signal','Suspicious content enters the analysis flow.'],['02 / Inspect the patterns','Warning signs are examined and explained.'],['03 / Decide with clarity','Review the evidence and choose a safer action.']];let stage=0;
  const setStage=()=>{fx.dataset.stage=String(stage);get('fxTitle').textContent=stages[stage][0];get('fxDescription').textContent=stages[stage][1];root.querySelectorAll('.fx-steps i').forEach((el,i)=>el.classList.toggle('active',i===stage));};setStage();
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
  function addFinding(label:string,detail:string){const el=document.createElement('div');el.className='evidence-item';const title=document.createElement('strong');title.textContent=label;el.append(title,document.createTextNode(detail));evidence.append(el);}
  function clearResult(){revision++;aiBtn.hidden=true;score.textContent='—';risk.textContent='Awaiting analysis';meter.style.strokeDashoffset='326.7';evidence.replaceChildren();setStatus('');aiStatus.textContent='';}
  function clearImage(){if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=undefined;img.removeAttribute('src');img.hidden=true;fileInput.value='';}
  function selectMode(id:typeof current){current=id;input.value='';input.placeholder=types.find(t=>t.id===id)!.placeholder;upload.hidden=id!=='image';if(id!=='image')clearImage();clearResult();renderTabs();}
  function renderTabs(){tabs.replaceChildren();for(const m of types){const b=document.createElement('button');b.type='button';b.className='tab'+(m.id===current?' active':'');b.textContent=m.label;b.setAttribute('aria-pressed',String(m.id===current));b.addEventListener('click',()=>selectMode(m.id),{signal});tabs.append(b);}}
  function runScan(){clearResult();const content=input.value.trim();if(!content){setStatus('Enter or extract some text before analysing.',true);input.focus();return;}if(content.length>12000){setStatus('Please use 12,000 characters or fewer.',true);return;}try{const r=analyse(current==='image'?'message':current,content);score.textContent=String(r.score);risk.textContent=r.level;meter.style.transition=paused?'none':'stroke-dashoffset .7s ease';meter.style.strokeDashoffset=String(326.7*(1-r.score/100));for(const f of r.findings)addFinding(f.label,f.detail);if(!r.findings.length)addFinding('No strong indicators found','This does not establish that the content is safe.');addFinding('Recommended action',r.action);setStatus('Local checks complete. No content was uploaded.');return true;}catch(e){setStatus(e instanceof Error?e.message:'Unable to analyse content.',true);}}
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

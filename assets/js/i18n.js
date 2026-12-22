// FR (défaut, lu depuis le HTML) / EN
const EN = {
  'nav.vision':'Camera','nav.archi':'Architecture','nav.preuve':'Dashboard','nav.boitier':'3D model','nav.dossier':'Pricing',
  'cine':'Guided tour','cta.demo':'Request a demo','cta.demo.s':'Demo',
  'a0.h':'Protecting every gesture without ever watching anyone.',
  'a0.p':'AEGIS is an AI box that spots a missing helmet or vest on your industrial sites in real time, without a single image ever leaving the device.',
  'a0.b':'See the box',
  'a1.h':'An infrared camera behind the visor.',
  'a1.p':'The box carries its own infrared-vision camera. It can also analyse the feed of the cameras already installed on your site.',
  'a2.h':'Everything fits inside the box.',
  'a2.p':'A Raspberry Pi 5, cooled by an aluminium heatsink, runs the YOLO model on site. A forgotten helmet is only reported if it stays missing for ten seconds, to avoid false alarms.',
  'pin.shell':'Protective shell, 3D-printed','pin.core':'Raspberry Pi 5 and heatsink','pin.cam':'Infrared camera','pin.opt':'Chassis',
  'pk.a':'Anonymous signal','pk.b':'Zone B · no image',
  'st.tag':'Prevention manager workstation · Local network',
  'a3.h':'A signal reaches the office, never an image.',
  'a3.p2':'Only an anonymous message travels between the box and the prevention desk: the zone, the time and the missing equipment.',
  'a4.hint':'Drag to rotate it.',
  'a4.h':'The box, just as it came off the printer.',
  'a4.p':'This is the team\'s SolidWorks model, printed in PLA. Turn it around, then open it up to see what it contains.',
  'hw.ex':'Exploded view','hw.as':'Assemble','hw.reset':'Reset',
  'sp.h':'Hardware','sw.h':'Software',
  'a4.m1':'Raspberry Pi 5 with cooling','a4.m2':'Infrared camera','a4.m3':'PoE splitter','a4.m4':'3D-printed shell (PLA)',
  'a4.s1':'Local server inside the box','a4.s2':'YOLO detection, item by item','a4.s3':'Web statistics interface',
  'd.h':'The price of an accident, the price of AEGIS.',
  'd.lead':'In 2024, Belgium recorded 128,939 workplace accidents (Fedris). Wearing protective equipment still depends on the human factor: AEGIS helps enforce it without filming anyone.',
  'o.h':'The offer for an industrial site',
  'o.p':'The pack includes ten boxes, cabling, calibration and training for your teams.',
  'o.i':'at installation, one time only','o.m':'per month, subscription',
  'o.y':'That is €38,000 for the first year, for ten boxes.',
  'd.roi':'Calculate your return on investment',
  'd.sim.cams':'Number of boxes installed',
  'd.sim.a':'First year:','d.sim.b':'If a single serious accident is avoided, you save','d.sim.c':'a saving of','d.sim.d':'and an investment paid back in','d.sim.mo':'months',
  'd.rn':'The team\'s cautious assumption: €200,000 for a serious accident (our report mentions up to €400,000), €3,800 per box in the first year. Indicative estimate.',
  'd.eth':'Anonymity is built into the design',
  'd.flowtxt':'The box analyses its camera image on site, then sends the prevention desk only an anonymous signal.',
  'p1.t':'No image is stored or sent to the cloud.',
  'p2.t':'No facial recognition: AEGIS does not know who the person is.',
  'p3.t':'A prevention statistics tool, not a sanctions tool.',
  'p4.t':'Designed to comply with the GDPR and collective agreement no. 68.',
  'd.use':'Where AEGIS is installed',
  'uc.1t':'Industrial sites and workshops','uc.1d':'Production lines, maintenance and mechanical hazard areas.',
  'uc.2t':'Temporary or mobile worksites','uc.2d':'Co-activity, earthworks and lifting areas.',
  'uc.3t':'Logistics and loading docks','uc.3d':'Vehicle traffic and manoeuvring areas.',
  'uc.4t':'Subcontractor and visitor access','uc.4d':'Automatic check before entering a regulated area.',
  'pf.h':'What we measured',
  'pf.s':'On the public SH17 image set, the model reaches a precision of 0.93 for the helmet and 0.93 for the high-visibility vest.',
  'pf.note':'These measurements cover 810 test images and were made off-site, and speed has not yet been measured on the Raspberry Pi. Across all head sizes the helmet recall is 0.75: very small heads are often missed. SH17 images are under the CC BY-NC-SA 4.0 licence.',
  'pf.cap':'Prototype capture. The face is blurred for this presentation.',
  'd.team':'Built with the people who will use it',
  'team.h':'More than twenty field meetings with prevention advisers, site managers and site directors, and eight letters of intent from industrial and construction companies. These are not contracts yet.',
  'team.p1':'Business and strategy','team.p2':'R&amp;D and engineering',
  'team.n':'Nine engineering students at the Faculty of Engineering of Mons (UMONS).',
  'd.faq':'Frequently asked questions',
  'q1':'Do we need to change our cameras?','a1':'The box has its own camera and can also read the feed of the cameras you already have.',
  'q2':'Are images stored?','a2':'The stream is analysed live inside the box: no image is stored or sent to the cloud.',
  'q3':'Can a worker be identified or sanctioned?','a3':'AEGIS uses no facial recognition and its reports are anonymous: it is a statistics tool, not a disciplinary one.',
  'q4':'Which equipment is detected?','a4':'The helmet and the high-visibility vest, the two items checked by default. The architecture can be extended to other equipment, to be trained and validated on your site.',
  'q5':'How do we get started?','a5':'Write to us with the form below: we organise a demo or a free one-month pilot on a critical area of your site.',
  'ct.h':'Let\'s talk about your site','ct.p2':'A demo, or a pilot test on one area of your site.',
  'f.name':'Name *','f.mail':'Email address *','f.co':'Company','f.msg':'Message','f.send':'Send the request',
  'f.fine':'When you send this form, your email client opens with the details pre-filled.',
  'foot':'© 2026 AEGIS Pro Tech. Faculty of Engineering of Mons (UMONS). All rights reserved.',
  'ar.pp':'Pause or play','ar.skip':'Skip to content','ar.lang':'Change language','ar.menu':'Menu','ar.sec':'Sections','ar.model':'Interactive 3D model of the AEGIS box: left and right arrow keys rotate it',
  'hl.h':'The highlights.','hl.cta':'Request a demo',
  'hl.1b':"An infrared camera inside the box.",'hl.1s':"Set behind the visor, it watches the area to protect. The box can also analyse the feed of the cameras already installed on your site.",
  'hl.2b':"Intelligence that stays in the box.",'hl.2s':"The YOLO model runs on a Raspberry Pi 5 cooled by an aluminium heatsink. It spots a missing helmet or vest, one item of equipment at a time.",
  'hl.3b':"A signal reaches the office, never an image.",'hl.3s':"The prevention desk only receives an anonymous message: the zone, the time and the missing equipment. No image is stored.",
  'hl.4b':"A 3D-printed box that opens in three parts.",'hl.4s':"The protective shell, the Raspberry Pi with its heatsink and the chassis that carries the camera. It is the team's SolidWorks model.",
  'hl.5b':"Installation taken care of.",'hl.5s':"The pack includes ten boxes, the cabling, the calibration and training for your teams.",
  /* tableau de bord */
  'dx.title':'Safety dashboard','dx.online':'4 / 4 cameras online · Local network','dx.demo':'Demo data',
  'dx.t1':'Overview','dx.t2':'Prevention report','dx.t3':'Alerts','dx.t4':'Action plan',
  'dx.za':'Zone A · Entrance','dx.zb':'Zone B · Workshop','dx.zc':'Zone C · Dock',
  'dx.helm':'Helmet','dx.vest':'Vest','dx.local':'Local signal','dx.stored':'Images stored',
  'dx.k1':'Reminders issued','dx.k2':'Average correction','dx.k3':'Images stored',
  'dx.r1':'Weekly report','dx.exp':'Export PDF / CSV','dx.zones':'Reminders by zone',
  'dx.norm2':'Per 100 monitored hours','dx.norm3':'Computed from the recorded monitoring hours.',
  'dx.frame':'Framework','dx.frame2':'Designed for GDPR &amp; CBA no. 68 compliance',
  'dx.c1':'Action','dx.c2':'Owner','dx.c3':'Due','dx.c4':'Status',
  'dx.ac1':'Helmet rules reminder at briefing','dx.ac2':'Helmet rack installed at Zone B entrance','dx.ac3':'Check the local signal in Zone C',
  'dx.who1':'Team leader','dx.who2':'Workshop manager','dx.who3':'Prevention advisor',
  'dx.due1':'This week','dx.due2':'Completed','dx.due3':'Next week',
  'dx.open':'Open actions','dx.closed':'Closed actions',
  'dx.zcol':'Zone','dx.sig':'On-site signal','dx.test':'Test signal',
  'dx.m.sound':'Sound','dx.m.light':'Visual','dx.m.both':'Sound and visual','dx.m.none':'None',
  'dx.s1':'Active rules','dx.s1v':'3 zones','dx.s2':'Night mode 10pm–6am','dx.s2v':'No sound signal','dx.s3':'Video transmitted','dx.s3v':'0 bytes',
  'dx.hint':'The signal stays on site: no image leaves the box.'
};
const MSG = {
  fr:{ok:'Votre messagerie s\'ouvre avec le message pré-rempli. Merci !',err:'Merci de renseigner votre nom et une adresse e-mail valide.'},
  en:{ok:'Your email client is opening with the message pre-filled. Thank you!',err:'Please enter your name and a valid email address.'}
};
let lang = 'fr';
const subs = [];
export const getLang = () => lang;
export const msg = k => MSG[lang][k];
export const onLang = fn => subs.push(fn);
// grands nombres selon la langue : « 128 939 » (FR, espace insécable) / « 128,939 » (EN)
export const fmtNum = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '\u00a0');
export function initI18n(){
  const els = [...document.querySelectorAll('[data-i18n]')];
  els.forEach(el => { el.dataset.fr = el.innerHTML; });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.dataset.frAria = el.getAttribute('aria-label'); });
  const btn = document.getElementById('lang');
  function apply(l){
    lang = l;
    document.documentElement.lang = l;
    els.forEach(el => {
      const v = l === 'fr' ? el.dataset.fr : EN[el.dataset.i18n];
      if (v !== undefined) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { const v = l === 'fr' ? el.dataset.frAria : EN[el.dataset.i18nAria]; if (v) el.setAttribute('aria-label', v); });
    btn.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', (i === 0) === (l === 'fr')));
    document.title = l === 'fr' ? 'AEGIS Pro Tech — L\'IA qui protège sans surveiller' : 'AEGIS Pro Tech — AI that protects without watching';
    try { localStorage.setItem('aegis-lang', l); } catch(e){}
    subs.forEach(f => f(l));
  }
  btn.addEventListener('click', () => apply(lang === 'fr' ? 'en' : 'fr'));
  let saved = null; try { saved = localStorage.getItem('aegis-lang'); } catch(e){}
  if (saved === 'en') apply('en');
}
export { EN };

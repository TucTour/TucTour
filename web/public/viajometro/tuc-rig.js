/* eslint-disable */
/*
  <tuc-rig>: the animated Tuc puppet, from the TucTour design system artifact "O Tuc em cena"
  (only the rig; the perch-to-perch flight and the biome scenes were left out).
  Attributes: size, mode (perched|takeoff|flying|hop|landing), behavior (calm|look|peck|scratch|
  wing|chirp|hop|hover|shake|doze|balance|sidestep|turn|dance|bow|auto), loop (seconds, 0 = once),
  gaze ("x,y" -1..1), follow, shadow, base (folder of the 8 puppet PNGs). The art faces right.
*/
(function () {
  if (customElements.get('tuc-rig')) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ss = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const DUR = { look: 2.8, peck: 2.2, scratch: 2.4, wing: 2.6, chirp: 1.6, hop: 2.1, hover: 2.95, shake: 1.3, doze: 5.4, balance: 2.6, sidestep: 2.9, turn: 2.5, dance: 2.5, bow: 2.3, calm: 2 };
  const AUTO = [['look', 3], ['peck', 2], ['scratch', 1.6], ['wing', 1.3], ['chirp', 2], ['shake', 1.4], ['balance', 1], ['sidestep', 1.4], ['turn', 1.3], ['dance', .8], ['bow', .8], ['hop', 1], ['doze', .6]];
  // TucTour patch: product decision, the puppet always moves, even when the system asks for less motion.
  const reduzido = () => false;
  window.tucMovimento = (modo) => {
    window.TUC_MOVIMENTO = modo;
    document.querySelectorAll('tuc-rig, tuc-voo').forEach(el => { if (el.isConnected) { el.disconnectedCallback(); el.connectedCallback(); } });
  };
  // batida de asa assimétrica: descida rápida (38%), subida lenta. 1 = asa em cima, -1 = embaixo
  const FLAP = (f) => { let p = (f / (Math.PI * 2)) % 1; if (p < 0) p += 1; return p < .38 ? Math.cos(p / .38 * Math.PI) : -Math.cos((p - .38) / .62 * Math.PI); };
  const L = .41; // amplitudes de deslocamento (definidas na escala antiga) → escala 400
  const rot = (a, x, y) => `translate(${x}px,${y}px) rotate(${a.toFixed(2)}deg) translate(${-x}px,${-y}px)`;
  const NAVY = '#102a7c';
  let UID = 0;
  const WOPEN = 'M600 650C580 560 520 420 420 300C380 255 330 222 268 210C288 232 298 248 304 262C280 253 255 249 230 251C251 268 265 285 274 300C249 297 225 299 204 305C227 321 243 337 254 352C233 355 213 361 195 369C222 383 243 397 262 410C340 470 440 560 560 682Z';
  const TORSO = 'M598 462C652 444 734 468 774 540C814 612 814 722 782 802C754 872 700 922 630 932C570 940 508 920 468 880C438 848 448 798 478 738C508 678 536 598 556 536C566 500 578 472 598 462Z';
  const TORSO2 = 'M574 534C640 526 712 548 748 590C772 634 776 704 760 766C744 826 708 864 656 878C616 888 566 892 524 898C490 903 460 908 442 906C422 902 410 886 410 866C410 850 414 838 420 826C428 780 442 732 460 692C476 654 496 616 524 584C540 564 556 546 574 534Z';
  const TORSO_NAVY = '#092063';
  const BACKFILL = 'M566 536C538 552 512 576 498 604C488 626 482 654 480 686C480 702 488 712 502 712L600 712L640 600L604 540Z';
  const ART = {
    'wing-open-back': (u) => '<g transform="translate(40 -22)"><path d="' + WOPEN + '" fill="#0b1d5c"/></g>',
    'tail': (u) =>
      '<defs><linearGradient id="t' + u + '" x1="490" y1="840" x2="290" y2="1080" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + NAVY + '"/><stop offset="1" stop-color="#0a1e5e"/></linearGradient></defs>' +
      '<path d="M530 846C506 902 428 992 336 1074C314 1094 284 1094 282 1074C286 1048 334 978 384 900C414 856 456 828 496 826C516 826 532 832 530 846Z" fill="url(#t' + u + ')"/>' +
      '<path d="M470 872C430 930 370 1000 312 1062" stroke="#1c3a90" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>',
    'leg-back': (u) =>
      '<path d="M570 900C572 928 574 950 578 972" stroke="#D8721B" stroke-width="26" fill="none" stroke-linecap="round"/>' +
      '<path d="M580 974C606 972 628 978 644 994M580 974C566 974 552 980 544 992" stroke="#D8721B" stroke-width="15" fill="none" stroke-linecap="round"/>',
    'leg-front': (u) =>
      '<path d="M634 892C636 922 638 946 642 968" stroke="#F28C28" stroke-width="28" fill="none" stroke-linecap="round"/>' +
      '<path d="M644 970C672 967 698 973 716 990M644 970C660 976 676 986 684 1000M644 970C628 971 614 978 606 990" stroke="#F59A3A" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<path d="M628 910C629 925 630 936 632 946" stroke="#ffc07a" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>',
    'torso': (u) =>
      '<defs><radialGradient id="b' + u + '" cx="690" cy="640" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1a3a92"/><stop offset=".55" stop-color="' + NAVY + '"/><stop offset="1" stop-color="#0b2066"/></radialGradient>' +
      '<linearGradient id="k' + u + '" x1="0" y1="520" x2="0" y2="850" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset=".72" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffe9bd"/></linearGradient>' +
      '<radialGradient id="d' + u + '" cx="520" cy="860" r="230" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#06143f" stop-opacity=".5"/><stop offset="1" stop-color="#06143f" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="' + TORSO + '" fill="url(#b' + u + ')"/><path d="' + TORSO + '" fill="url(#d' + u + ')"/>' +
      '<path d="M742 516C792 556 814 638 804 718C796 780 772 822 742 848C730 792 716 722 702 662C692 612 702 560 742 516Z" fill="url(#k' + u + ')"/>',
    'head': (u) =>
      '<defs><radialGradient id="h' + u + '" cx="660" cy="400" r="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1c3d96"/><stop offset=".6" stop-color="' + NAVY + '"/><stop offset="1" stop-color="' + NAVY + '"/></radialGradient>' +
      '<linearGradient id="u' + u + '" x1="736" y1="340" x2="1078" y2="480" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD24A"/><stop offset=".5" stop-color="#FDB02D"/><stop offset="1" stop-color="#F7861B"/></linearGradient>' +
      '<linearGradient id="l' + u + '" x1="760" y1="470" x2="1060" y2="500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F9A02A"/><stop offset="1" stop-color="#EB6F12"/></linearGradient></defs>' +
      '<path d="M556 702C544 612 548 488 586 414C620 354 680 326 728 334C744 337 752 348 754 362L762 474C748 522 728 562 700 602C680 640 662 680 642 720C610 732 576 726 556 702Z" fill="url(#h' + u + ')"/>' +
      '<path d="M762 456C800 486 816 548 804 608C794 656 766 694 722 724C700 732 672 732 652 724C672 666 700 614 718 566C734 528 748 490 762 456Z" fill="#ffffff"/>' +
      '<path d="M764 474C830 456 930 456 1000 476C1024 484 1038 498 1046 522C1020 522 980 518 920 512C860 506 800 498 772 492C768 486 765 480 764 474Z" fill="url(#l' + u + ')"/>' +
      '<path d="M740 362C800 326 920 318 1000 360C1044 384 1068 430 1066 480C1064 500 1056 514 1046 522C1040 500 1026 484 1004 474C930 452 830 452 764 474C746 444 738 400 740 362Z" fill="url(#u' + u + ')"/>' +
      '<path d="M1030 390C1058 418 1070 456 1066 484C1062 504 1054 516 1046 522C1040 502 1030 488 1016 480C1030 450 1036 420 1030 390Z" fill="#14205a"/>' +
      '<path d="M740 362C736 402 746 444 764 474L780 470C764 440 756 402 760 354Z" fill="#0d1141"/>' +
      '<path d="M790 344C870 324 950 336 1004 370" stroke="#FFE38E" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M764 474C840 454 940 454 1004 474C1026 482 1040 498 1046 520" stroke="#b5540b" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="686" cy="421" r="34" fill="#FC7817"/><circle cx="686" cy="421" r="34" fill="none" stroke="#dd620b" stroke-width="3"/>',
    'torso-v2': (u) =>
      '<defs><radialGradient id="b' + u + '" cx="660" cy="690" r="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0d2670"/><stop offset=".7" stop-color="#0a2163"/><stop offset="1" stop-color="#081b56"/></radialGradient></defs>' +
      '<path d="' + TORSO2 + '" fill="url(#b' + u + ')"/>',
    'wing-folded': (u) =>
      '<defs><linearGradient id="w' + u + '" x1="640" y1="560" x2="430" y2="890" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + NAVY + '"/><stop offset=".3" stop-color="#1d40a0"/><stop offset=".75" stop-color="#173793"/><stop offset="1" stop-color="#0e2670"/></linearGradient></defs>' +
      '<path d="M648 556C722 588 738 690 692 770C652 840 562 880 402 900C386 902 378 892 390 884C470 830 520 760 548 690C572 628 600 566 648 556Z" fill="url(#w' + u + ')"/>' +
      '<path d="M660 640C664 700 636 760 584 806M626 620C628 690 596 760 520 830M680 720C660 790 600 838 500 868" stroke="#4d74d6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".32"/>',
    'wing-open-front': (u) =>
      '<defs><linearGradient id="o' + u + '" x1="600" y1="660" x2="230" y2="230" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#17368d"/><stop offset="1" stop-color="#3561c6"/></linearGradient></defs>' +
      '<path d="' + WOPEN + '" fill="url(#o' + u + ')"/>' +
      '<path d="M598 640C570 560 520 470 440 380C470 470 520 560 570 660Z" fill="#5a82dc" opacity=".35"/>' +
      '<path d="M400 300L560 560M330 290L520 580M280 340L500 600" stroke="#0e2a78" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"/>'
  };
  const EX = 686, EY = 421;
  class TucRig extends HTMLElement {
    static get observedAttributes() { return ['size', 'mode', 'behavior', 'gaze', 'loop', 'shadow', 'base']; }
    connectedCallback() {
      try { if (!this._built || !this.P) this._build(); } catch (e) { console.warn('tuc-rig: falha ao montar', e && e.message); return; }
      this._size();
      if (!reduzido() && !this.hasAttribute('parado')) this._start(); else this._static();
    }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; this.s = null; }
    attributeChangedCallback(n) {
      if (!this._built) return;
      if (n === 'size') this._size();
      if (n === 'mode') this._modeStart = performance.now();
      if (n === 'behavior') { this._bStart = performance.now(); this._autoPick = null; }
      if (n === 'shadow' && this.P) this._shadow.style.display = this.getAttribute('shadow') === 'false' ? 'none' : '';
      if (n === 'base' && this.P) this._srcs();
    }
    get mode() { return this.getAttribute('mode') || 'perched'; }
    _size() {
      const s = +this.getAttribute('size') || 96; this._px = s;
      this.style.width = s + 'px'; this.style.height = s + 'px';
      if (this.stage) { const k = s / 980; this.stage.style.transform = `translate(0px, ${(s - 910 * k).toFixed(2)}px) scale(${k.toFixed(5)}) translate(-150px, -200px)`; }
    }
    _srcs() {}
    _build() {
      this._built = true;
      Object.assign(this.style, { display: 'inline-block', pointerEvents: 'none', userSelect: 'none' });
      if (!this.style.position) this.style.position = 'relative';
      // shadow DOM: o React continua dono do elemento
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>:host{display:inline-block;line-height:0}</style>';
      const div = (p) => { const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: 0, top: 0, width: '1280px', height: '1280px', transformOrigin: '0 0' }); p.appendChild(d); return d; };
      const shadow = document.createElement('span');
      Object.assign(shadow.style, { position: 'absolute', left: '50%', bottom: '4%', width: '40%', height: '5.5%', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(1,30,105,.24), rgba(1,30,105,0))', transform: 'translateX(-50%)' });
      if (this.getAttribute('shadow') === 'false') shadow.style.display = 'none';
      this._shadow = shadow; root.appendChild(shadow);
      this.stage = div(root);
      this.flipper = div(this.stage);
      this._img = {};
      const uid = ++UID;
      const base = this.getAttribute('base') || 'assets/puppet';
      // padrão: recortes oficiais (PNG). Só o corpo proposto (torso-v2) é vetorial.
      const img = (p, name) => { if (name !== 'torso-v2') { const i = document.createElement('img'); i.alt = ''; i.draggable = false; i.decoding = 'async'; i.src = (!this.getAttribute('base') && window.__resources && window.__resources['tuc-' + name]) || (base + '/' + name + '.png'); Object.assign(i.style, { position: 'absolute', left: 0, top: 0, width: '1280px', height: '1280px', maxWidth: 'none' }); p.appendChild(i); this._img[name] = i; return; } const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 1280 1280'); sv.setAttribute('width', '1280'); sv.setAttribute('height', '1280'); Object.assign(sv.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible' }); sv.innerHTML = ART[name](uid + name.replace(/-/g, '')); p.appendChild(sv); this._img[name] = sv; };
      this.wOB = div(this.flipper); img(this.wOB, 'wing-open-back');
      this.body = div(this.flipper);
      this.upA = div(this.body); this.tail = div(this.upA); img(this.tail, 'tail');
      this.legBw = div(this.body); this.legB = div(this.legBw); img(this.legB, 'leg-back');
      this.upB = div(this.body); img(this.upB, 'torso');
      // preenchimento das costas: cobre o vão entre a nuca e a asa (fica sob a cabeça e sob a asa)
      if (this.getAttribute('corpo') !== 'original') { const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 1280 1280'); sv.setAttribute('width', '1280'); sv.setAttribute('height', '1280'); Object.assign(sv.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible' });
        sv.innerHTML = '<path d="' + BACKFILL + '" fill="' + TORSO_NAVY + '"/>'; this.upB.appendChild(sv); }
      this.head = div(this.upB); img(this.head, 'head');
      const dot = (p, cx, cy, r, bg) => { const d = document.createElement('span'); Object.assign(d.style, { position: 'absolute', left: (cx - r) + 'px', top: (cy - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px', borderRadius: '50%', background: bg }); p.appendChild(d); return d; };
      this.eyeOpen = div(this.head); this.pupil = div(this.eyeOpen);
      dot(this.pupil, EX, EY, 20, '#0D1141'); dot(this.pupil, EX + 7, EY - 7, 6.8, '#FFFFFF'); dot(this.pupil, EX - 7, EY + 7, 2.8, 'rgba(255,255,255,.72)');
      const happy = document.createElement('span');
      Object.assign(happy.style, { position: 'absolute', left: (EX - 23) + 'px', top: (EY - 12) + 'px', width: '46px', height: '30px', boxSizing: 'border-box', border: '9.5px solid transparent', borderTopColor: '#0D1141', borderRadius: '50% 50% 0 0 / 100% 100% 0 0', opacity: 0 });
      this.head.appendChild(happy); this.happy = happy;
      const lidBox = document.createElement('span');
      Object.assign(lidBox.style, { position: 'absolute', left: (EX - 25) + 'px', top: (EY - 25) + 'px', width: '50px', height: '50px', borderRadius: '50%', overflow: 'hidden' });
      const lid = document.createElement('span');
      Object.assign(lid.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '0%', boxSizing: 'border-box', background: '#FC7817', borderBottom: '0 solid #0D1141', borderRadius: '0 0 50% 50% / 0 0 22% 22%' });
      lidBox.appendChild(lid); this.head.appendChild(lidBox); this.lid = lid;
      this.legFw = div(this.body); this.legF = div(this.legFw); img(this.legF, 'leg-front');
      this.upC = div(this.body);
      this.wF = div(this.upC); img(this.wF, 'wing-folded');
      this.wOF = div(this.upC); img(this.wOF, 'wing-open-front');
      this._srcs(); this._size();
      this.P = true;
      this._open = this.mode === 'flying';
      this.wOB.style.opacity = this._open ? 1 : 0; this.wOF.style.opacity = this._open ? 1 : 0; this.wF.style.opacity = this._open ? 0 : 1;
    }
    _static() { this.wOB.style.opacity = 0; this.wOF.style.opacity = 0; this.wF.style.opacity = 1; this._open = false; }
    _start() {
      if (this._raf) return;
      const now0 = performance.now();
      this._last = now0; this._bStart = now0; this._modeStart = now0; this._gap = 1.5 + Math.random() * 2;
      this._phase = Math.random() * 10;
      const fly = this.mode === 'flying';
      this.s = { bx: 0, by: 0, bs: 1, bsx: 1, ws: fly ? 1 : 0, wa: 0, wsy: 1, ba: 0, bsy: 1, ff: 0, sc: 0, lb: fly ? 50 : 0, lf: fly ? 54 : 0, px: 0, py: 0, lid: 0, lfw: fly ? 1 : 0, hx: 0, hy: 0, bk: 0 };
      this.sp = { ht: [0, 0], tt: [0, 0], bt: [0, 0], hx: [0, 0] };
      this._prevBy = 0;
      this._nextBlink = now0 + 1400 + Math.random() * 1500; this._blinkEnd = 0;
      this._sacc = { t: now0, ht: 0, gx: 0, gy: 0 };
      this._nextFlick = now0 + 2500 + Math.random() * 3000;
      const tick = (now) => { this._tick(now); this._raf = requestAnimationFrame(tick); };
      this._raf = requestAnimationFrame(tick);
    }
    _pickAuto() {
      const pool = AUTO.filter(([b]) => b !== this._autoPick);
      let r = Math.random() * pool.reduce((a, [, w]) => a + w, 0);
      for (const [b, w] of pool) { r -= w; if (r <= 0) return b; }
      return pool[0][0];
    }
    _behavior(now) {
      let b = this.getAttribute('behavior') || 'calm';
      const loop = this.hasAttribute('loop') ? +this.getAttribute('loop') : 3.4;
      if (b === 'auto') {
        if (!this._autoPick || (now - this._bStart) / 1000 > DUR[this._autoPick] + this._gap) {
          this._autoPick = this._pickAuto(); this._gap = 2.4 + Math.random() * 3.2; this._bStart = now;
        }
        b = this._autoPick;
        if ((now - this._bStart) / 1000 > DUR[b]) return 'calm';
      } else if (loop > 0 && b !== 'calm' && b !== 'look') {
        const period = Math.max(loop, DUR[b] + 0.6);
        if ((now - this._bStart) / 1000 > period) this._bStart = now;
      }
      return b;
    }
    _spring(k, target, dt, stiff, damp) {
      const c = this.sp[k];
      c[1] += ((target - c[0]) * stiff - c[1] * damp) * dt;
      c[0] += c[1] * dt;
      return c[0];
    }
    _tick(now) {
      if (!this.s || !this.P) return;
      const s = this.s, dt = clamp((now - this._last) / 1000, .001, .05); this._last = now;
      const sm = 1 - Math.exp(-11 * dt), fs = 1 - Math.exp(-18 * dt);
      const mode = this.mode, beh = mode === 'perched' ? this._behavior(now) : 'calm';
      const bE = (now - this._bStart) / 1000, mE = (now - this._modeStart) / 1000, ph = now / 1000 + this._phase;
      let [gx, gy] = (this.getAttribute('gaze') || '0,0').split(',').map(Number);
      gx = gx || 0; gy = gy || 0;
      // olhar de pássaro: a cabeça "salta" entre posições e para (sacadas), em vez de deslizar
      const sc0 = this._sacc;
      if (now > sc0.t) { sc0.t = now + 700 + Math.random() * 1600; sc0.ht = -6 + Math.random() * 12; sc0.gx = -1 + Math.random() * 2; sc0.gy = -.5 + Math.random(); }
      const breath = Math.sin(ph * 1.6);
      let T = { bx: 0, by: 0, bt: 0, bs: 1 + breath * .012, bsx: 1 + breath * .008, ht: sc0.ht + gy * 3, tt: Math.sin(ph * 1.6 - .9) * 1.5, ws: 0, wa: 0, wsy: 1, ba: -6, bsy: .95, ff: Math.sin(ph * 1.6 - .3) * .7, sc: 0, lb: 0, lf: 0, lid: 0, hx: 0, hy: 0, bk: 0 };
      // TucTour patch: with `follow`, the pointer drives eyes and head; no random saccades on top.
    if (this.hasAttribute('follow') && mode === 'perched') T.ht = gy * 14;
    else { gx = gx * .6 + sc0.gx * .6; gy = gy * .6 + sc0.gy * .5; }
      let happy = 0, flipX = 1, headK = 230;
      if (mode === 'takeoff') {
        const p = clamp(mE / .22, 0, 1), cr = ss(0, .75, p);
        Object.assign(T, { by: cr * 22, bs: 1 - cr * .06, bsx: 1 + cr * .03, bt: cr * -10, ht: cr * -8, ws: ss(.3, 1, p) * .9, wa: -14 * cr, tt: cr * 16 });
      } else if (mode === 'flying') {
        const fp = this.progress;
        if (typeof fp === 'number') {
          const tuck = 1 - ss(.82, 1, fp);
          Object.assign(T, { by: 0, bt: 10 - ss(.75, 1, fp) * 14, ws: 1, lb: 52 * tuck, lf: 56 * tuck - 30 * ss(.85, 1, fp), ht: -8 + ss(.75, 1, fp) * 6 });
          if (fp < .5) { const f = fp / .5 * Math.PI * 6, u = FLAP(f), u2 = FLAP(f - .5); Object.assign(T, { wa: -4 + 30 * u, wsy: .8 + .2 * Math.abs(u), ba: -10 + 24 * u2, bsy: .8 + .2 * Math.abs(u2), tt: -12 + u * 5, by: u * 6 }); }
          else if (fp < .78) { const g = Math.sin((fp - .5) * 9) * 2; Object.assign(T, { wa: -8 + g, wsy: .98, ba: -14 + g * .7, bsy: .96, tt: -14, by: Math.sin((fp - .5) * 6) * 3 }); }
          else { const f = (fp - .78) / .22 * Math.PI * 3, u = FLAP(f); Object.assign(T, { wa: -16 + u * 20, wsy: .8 + .22 * Math.abs(u), ba: -20 + u * 15, bsy: .84 + .16 * Math.abs(u), tt: -2 + u * 4, bt: -6 }); }
        } else {
          const cyc = ph % 3.6, f = ph * Math.PI * 2 * 1.7, u = FLAP(f), u2 = FLAP(f - .5);
          if (cyc < 2.3) Object.assign(T, { by: Math.sin(ph * 2.4) * 6 + u * 6, bt: 9, ws: 1, lb: 52, lf: 56, wa: -4 + 30 * u, wsy: .8 + .2 * Math.abs(u), ba: -10 + 24 * u2, bsy: .8 + .2 * Math.abs(u2), tt: -12 + u * 5, ht: -8 });
          else { const g = Math.sin(cyc * 3) * 2; Object.assign(T, { by: Math.sin(ph * 2) * 8, bt: 5 + g, ws: 1, lb: 52, lf: 56, wa: -8 + g, wsy: .98, ba: -14, bsy: .96, tt: -14 + g, ht: -6 }); }
        }
      } else if (mode === 'hop') {
        const p = clamp(mE / .45, 0, 1), a = Math.sin(p * Math.PI);
        Object.assign(T, { ws: .55 * a + .1, wa: -18 * a, ba: -20 * a, lb: 26 * a, lf: 30 * a, tt: -14 * a, bt: 6 * a, ht: -6 * a, bs: 1 + .03 * a });
      } else if (mode === 'landing') {
        const p = clamp(mE / .45, 0, 1), imp = Math.sin(p * Math.PI * 2.2) * Math.exp(-p * 3.8);
        const ws = Math.max(0, 1 - ss(.1, .75, p));
        Object.assign(T, { by: Math.sin(p * Math.PI) * 16, bs: 1 - Math.sin(p * Math.PI) * .07, bsx: 1 + Math.sin(p * Math.PI) * .04, tt: imp * 24, ws, wa: -12 * ws, ht: imp * -9 + 4 * Math.sin(p * Math.PI), bt: -4 * (1 - p) });
      } else if (beh === 'look') {
        // olha para um lado, para, olha pro outro, inclina a cabeça para ver de cima
        const seq = [[-9, .9, -.2], [6, -.8, .1], [-2, .3, .6], [12, -.2, .9], [-14, .8, -.6]];
        const q = seq[Math.floor(Math.max(0, bE) / .56) % seq.length];
        T.ht = q[0]; gx = q[1]; gy = q[2]; T.bt = q[1] * 3; T.tt = -q[1] * 3; T.hx = q[0] > 8 ? 3 : 0; headK = 420;
      } else if (beh === 'peck') {
        const env = ss(.05, .35, bE) * (1 - ss(1.75, 2.15, bE));
        const k = Math.pow(Math.max(0, Math.sin((bE - .3) * Math.PI * 4.2)), 2);
        Object.assign(T, { bt: 14 * env, ht: (16 + k * 20) * env, hx: (4 + k * 7) * env, hy: (3 + k * 9) * env, tt: -14 * env - k * 7 * env, by: 5 * env + k * 3 * env, lid: k > .8 ? .5 : 0 });
        gy = .8 * env; headK = 520;
      } else if (beh === 'scratch') {
        const up = ss(.04, .5, bE), dn = 1 - ss(1.9, 2.4, bE); T.sc = Math.min(up, dn);
        const scrub = Math.sin((bE - .45) * Math.PI * 6);
        Object.assign(T, { ht: T.sc * (-14 + scrub * 2.4), by: T.sc * 3, tt: 5 * T.sc });
        happy = T.sc > .6 ? 1 : 0;
      } else if (beh === 'wing') {
        const env = Math.min(ss(.05, .45, bE), 1 - ss(2, 2.5, bE)), st = Math.sin((bE - .35) * Math.PI * 1.9);
        Object.assign(T, { ws: env, wa: -10 + st * 20, wsy: .86 + Math.cos((bE - .35) * Math.PI * 1.9) * .14, ba: -16 + st * 15, bsy: .9, by: -6 * env, bs: 1 + .02 * env, ht: -6 * env, tt: 10 * env, lb: 24 * env, bt: 4 * env, bk: 8 * Math.max(0, st) * env });
        happy = env > .7 && st > .3 ? 1 : 0;
      } else if (beh === 'chirp') {
        const env = Math.sin(clamp(bE / 1.6, 0, 1) * Math.PI), bo = Math.pow(Math.abs(Math.sin(bE * Math.PI * 3)), .7);
        Object.assign(T, { ht: -12 * env * (.5 + .5 * bo), hy: -3 * bo * env, by: -3 * bo * env, tt: 9 * bo * env, bsx: 1 + .03 * bo * env, bs: 1 + .02 * bo * env });
        headK = 380;
      } else if (beh === 'hop' && bE < 1.95) {
        const hp = (bE % .65) / .65;
        if (hp < .22) { const q = Math.sin(hp / .22 * Math.PI); T.by = q * 12; T.bs = 1 - .09 * q; T.bsx = 1 + .05 * q; }
        else if (hp < .82) { const a = Math.sin((hp - .22) / .6 * Math.PI); Object.assign(T, { by: -62 * a, bs: 1 + .05 * a, bsx: 1 - .02 * a, ws: .62 * a, wa: -18 * a, ba: -20 * a, tt: -14 * a, ht: -8 * a, lb: 18 * a, lf: 20 * a }); happy = a > .35 ? 1 : 0; }
        else { const q = Math.sin((hp - .82) / .18 * Math.PI); T.by = q * 8; T.bs = 1 - .05 * q; T.tt = 10 * q; }
      } else if (beh === 'hover') {
        if (bE < .24) { const cr = ss(0, .24, bE); Object.assign(T, { by: cr * 18, bs: 1 - cr * .08, ws: ss(.08, .24, bE) * .8, wa: -12 * cr, tt: cr * 10 }); }
        else if (bE < 2.35) { const Lf = ss(.24, .55, bE) * (1 - ss(2, 2.35, bE)), f = (bE - .24) * 12, u = FLAP(f), u2 = FLAP(f - .5); Object.assign(T, { by: -90 * Lf + u * 8 * Lf, ws: 1, wa: -4 + 30 * u, wsy: .8 + .2 * Math.abs(u), ba: -10 + 24 * u2, bsy: .8 + .2 * Math.abs(u2), lb: 40 * Lf, lf: 44 * Lf, bt: 6 * Lf, tt: (-10 + u * 5) * Lf, ht: -4 * Lf }); }
        else if (bE < 2.95) { const p = clamp((bE - 2.35) / .6, 0, 1), imp = Math.sin(p * Math.PI * 2.2) * Math.exp(-p * 3.8), ws = Math.max(0, 1 - ss(0, .68, p)); Object.assign(T, { by: Math.sin(p * Math.PI) * 14, ws, wa: -12 * ws, tt: imp * 18, ht: imp * -6 }); }
      } else if (beh === 'shake') {
        const env = Math.sin(clamp(bE / .95, 0, 1) * Math.PI), w = Math.sin(bE * 46);
        Object.assign(T, { bt: w * 4 * env, ht: -w * 9 * env - 3 * env, hx: w * 2 * env, tt: Math.sin(bE * 46 - 1.2) * 14 * env, bs: 1 + .05 * env, bsx: 1 + .06 * env, ff: w * 10 * env, by: -2 * env });
        happy = bE > .9 && bE < 1.3 ? 1 : 0; headK = 900;
      } else if (beh === 'doze') {
        const close = ss(.2, 1.2, bE) * (1 - ss(4.4, 4.55, bE)), deep = Math.sin(ph * 1.1);
        Object.assign(T, { lid: .96 * close, ht: 14 * close + deep * 2 * close, hy: 3 * close, bt: 3 * close, by: 6 * close, bs: 1 + deep * .02 * close, bsx: 1 + .04 * close, tt: 5 * close });
        if (bE > 4.4 && bE < 4.9) { const j = Math.sin((bE - 4.4) / .5 * Math.PI); Object.assign(T, { ht: -12 * j, by: -10 * j, ws: .35 * j, wa: -16 * j, tt: -16 * j, lid: 0 }); }
        gx = 0; gy = .4;
      } else if (beh === 'balance') {
        const env = ss(.05, .4, bE) * (1 - ss(2.1, 2.6, bE)), w = Math.sin(bE * 5.2) * (1 - bE / 3.2);
        Object.assign(T, { bt: w * 10 * env, ht: -w * 4 * env, tt: -w * 18 * env, ws: .5 * env, wa: (-12 - w * 14) * env, ba: (-16 + w * 12) * env, by: Math.abs(w) * 4 * env });
      } else if (beh === 'sidestep') {
        const hop = (t0, x0, x1) => { const p = clamp((bE - t0) / .36, 0, 1); return { x: x0 + (x1 - x0) * ss(0, 1, p), y: -Math.sin(p * Math.PI) * 22, on: p > 0 && p < 1 }; };
        const seq = [hop(.1, 0, 60), hop(.6, 60, 120), hop(1.7, 120, 60), hop(2.2, 60, 0)];
        const cur = bE < .6 ? seq[0] : bE < 1.7 ? seq[1] : bE < 2.2 ? seq[2] : seq[3];
        Object.assign(T, { bx: cur.x, by: cur.y, ff: cur.on ? -8 : 0, tt: cur.on ? -10 : 3, bs: cur.on ? 1.02 : 1, lb: cur.on ? 14 : 0, lf: cur.on ? 16 : 0 });
        if (bE > 1.05 && bE < 1.6) { T.ht = -6 + Math.sin((bE - 1.05) * 12) * 3; gy = .5; }
      } else if (beh === 'turn') {
        const a = ss(0, .22, bE), b = ss(.22, .42, bE), c = ss(1.6, 1.8, bE), d = ss(1.8, 2.05, bE);
        flipX = bE < .22 ? 1 - .32 * a : bE < 1.8 ? (bE < 1.6 ? -.68 - .32 * b : -1 + .32 * c) : .68 + .32 * d;
        if (Math.abs(bE - .22) < .07 || Math.abs(bE - 1.8) < .07) T.lid = 1;
        if (bE > .45 && bE < 1.6) { T.ht = Math.sin((bE - .45) * 4) * 5 - 2; T.tt = Math.sin((bE - .45) * 6) * 5; }
      } else if (beh === 'dance') {
        const env = ss(.05, .35, bE) * (1 - ss(2.05, 2.5, bE)), q = Math.sin(bE * 7.5);
        Object.assign(T, { bt: q * 9 * env, by: -Math.abs(q) * 16 * env, tt: Math.sin(bE * 15) * 18 * env, ht: Math.cos(bE * 7.5) * 10 * env - q * 6 * env, ws: .45 * env, wa: (-10 + Math.sin(bE * 15) * 12) * env, ba: (-14 + Math.sin(bE * 15) * 10) * env });
        happy = Math.abs(q) > .7 && env > .5 ? 1 : 0;
      } else if (beh === 'bow') {
        const env = ss(.05, .55, bE) * (1 - ss(1.65, 2.25, bE));
        Object.assign(T, { bt: 18 * env, ht: 14 * env, hx: 3 * env, ws: .55 * env, wa: -14 * env, ba: -18 * env, tt: -22 * env, by: 9 * env });
        happy = env > .55 ? 1 : 0;
      }
      // TucTour patch: the body, not the whole bird, tilts towards the pointer, so the feet stay planted.
      if (this.hasAttribute('follow') && mode === 'perched') T.bt += gy * 10;
      // abanadinha de cauda espontânea (marca de pássaro de verdade)
      if (mode === 'perched' && now > this._nextFlick) { this.sp.tt[1] -= 260; this._nextFlick = now + 2600 + Math.random() * 4200; }
      const vy = (s.by - this._prevBy) / dt; this._prevBy = s.by;
      T.tt += clamp(vy * .05, -12, 12);
      T.lfw = mode === 'flying' || mode === 'hop' ? 1 : 0;
      for (const k of ['bx', 'by', 'bs', 'bsx', 'ws', 'ff', 'sc', 'lb', 'lf', 'lid', 'lfw', 'hy', 'bk']) s[k] += (T[k] - s[k]) * sm;
      for (const k of ['wa', 'wsy', 'ba', 'bsy']) s[k] += (T[k] - s[k]) * fs;
      const bt = this._spring('bt', T.bt, dt, 150, 16);
      const ht = this._spring('ht', T.ht, dt, headK, 2 * Math.sqrt(headK) * .9);
      const hx = this._spring('hx', T.hx, dt, headK, 2 * Math.sqrt(headK) * .9);
      const tt = this._spring('tt', T.tt, dt, 140, 9);
      const pxT = mode === 'flying' ? 3 : clamp(gx * 4.2, -4.6, 4.6), pyT = mode === 'flying' ? -1 : clamp(gy * 3.6, -4, 4);
      const ps = 1 - Math.exp(-26 * dt);
      s.px += (pxT - s.px) * ps; s.py += (pyT - s.py) * ps;
      let blink = 0;
      if (now >= this._nextBlink) { this._blinkEnd = now + 150; this._nextBlink = now + (Math.random() < .22 ? 320 : 2400 + Math.random() * 2800); }
      if (now < this._blinkEnd) blink = Math.sin((1 - (this._blinkEnd - now) / 150) * Math.PI);
      const K = this._px / 980, f2 = (n) => n.toFixed(2), IL = 1 / L;
      const air = mode === 'flying' ? .85 : clamp(-s.by / 72, 0, 1);
      this._shadow.style.transform = `translateX(calc(-50% + ${(s.bx * K * flipX).toFixed(1)}px)) scale(${(1 - air * .5).toFixed(3)})`;
      this._shadow.style.opacity = (mode === 'flying' ? 0 : 1 - air * .7).toFixed(3);
      this.flipper.style.transform = flipX === 1 ? '' : `translate(610px,0) scaleX(${flipX.toFixed(3)}) translate(-610px,0)`;
      // subir = o corpo todo sai do galho; descer = só agacha (pés plantados)
      const lift = Math.min(s.by, 0), crouch = Math.max(s.by, 0);
      const bodyT = `translate(${f2(s.bx)}px,${f2(lift)}px) translate(610px,990px) scale(${s.bsx.toFixed(4)},${(s.bs * (1 - crouch / 620)).toFixed(4)}) translate(-610px,-990px)`;
      const upT = rot(bt, 610, 900), legT = rot(bt * s.lfw, 610, 900);
      this.body.style.transform = bodyT;
      this.upA.style.transform = upT; this.upB.style.transform = upT; this.upC.style.transform = upT;
      this.legBw.style.transform = legT; this.legFw.style.transform = legT;
      this.tail.style.transform = rot(tt, 448, 882);
      this.legB.style.transform = rot(s.lb, 576, 905);
      const sc = s.sc, osc = sc > .65 ? Math.sin(bE * Math.PI * 5.2) * 8 * sc : 0;
      const lr = sc > .02 ? -84 * sc + s.lf * (1 - sc) : s.lf;
      this.legF.style.transform = `translate(${f2(158 * sc + osc)}px,${f2(-320 * sc - Math.abs(osc) * .4)}px) ${rot(lr, 636, 898)}`;
      // cabeça estabilizada: compensa parte da inclinação do corpo
      this.head.style.transform = `translate(${f2(hx * IL)}px,${f2(s.hy * IL)}px) ${rot(ht - bt * .55, 635, 640)}`;
      this.pupil.style.transform = `translate(${f2(s.px * 2.7)}px,${f2(s.py * 2.7)}px)`;
      this.eyeOpen.style.opacity = happy ? 0 : 1; this.happy.style.opacity = happy ? 1 : 0;
      const lv = happy ? 0 : Math.max(blink, s.lid, T.lid > .99 ? 1 : 0);
      this.lid.style.height = (lv * 100).toFixed(1) + '%';
      this.lid.style.borderBottomWidth = lv > .18 ? '6px' : '0';
      // asa dobrada ↔ aberta: troca seca com histerese
      if (this._open) { if (s.ws < .2) this._open = false; } else if (s.ws > .32) this._open = true;
      const oO = this._open ? 1 : 0;
      this.wF.style.opacity = 1 - oO; this.wF.style.transform = rot(-14 * s.ws + s.ff, 595, 625);
      this.wOF.style.opacity = oO; this.wOF.style.transform = `${rot(s.wa, 595, 625)} translate(595px,625px) scale(1,${s.wsy.toFixed(3)}) translate(-595px,-625px)`;
      this.wOB.style.opacity = oO; this.wOB.style.transform = `${bodyT} ${upT} ${rot(s.ba, 638, 608)} translate(638px,608px) scale(1,${s.bsy.toFixed(3)}) translate(-638px,-608px)`;
    }
  }
  customElements.define('tuc-rig', TucRig);
})();

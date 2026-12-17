// Application controller: screen flow (loading -> intro -> faction -> game), event delegation,
// persistence, audio and effects wiring.
import { GAME, FACTIONS, PROPERTIES, VEHICLES } from '../data.js';
import * as E from '../economy.js';
import { loadCampaign, saveCampaign, clearCampaign } from '../save.js';
import { AudioEngine } from '../audio.js';
import { Particles, ambientSmoke } from '../fx.js';
import { preload, backgroundUrl } from '../assets.js';
import { skylineLayers } from '../art/scenes.js';
import { icon } from '../art/icons.js';
import * as V from './views.js';
import { $, countTo, money, compact } from './dom.js';

const DEFAULT_SETTINGS = { music: 0.6, sfx: 0.8, muted: false, effects: true };

export class App {
  constructor(root, storage = window.localStorage) {
    this.root = root;
    this.storage = storage;
    this.state = null;
    this.tab = 'map';
    this.selectedFaction = -1;
    this.selectedPlot = -1;
    this.modal = null;
    this.settings = this.loadSettings();
    this.audio = new AudioEngine(this.settings);
    this.stopAmbient = null;
  }

  loadSettings() {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(this.storage.getItem(GAME.settingsKey) || '{}') };
    } catch (e) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings() {
    try {
      this.storage.setItem(GAME.settingsKey, JSON.stringify(this.settings));
    } catch (e) { /* storage full or disabled */ }
  }

  // ---------------------------------------------------------------- boot
  async start() {
    this.root.innerHTML = `
      <div class="screen screen-loading" id="loading"><div class="loading-inner"><div class="logo-mark">${logo()}</div><div class="loading-bar"><i id="loading-fill"></i></div><p class="muted small" id="loading-text">Preparing the city…</p></div></div>
      <div class="screen" id="screen"></div>
      <div class="modal-layer" id="modal" hidden><div class="modal-backdrop" data-action="close-modal"></div><div class="modal-sheet" role="dialog" aria-modal="true" id="modal-sheet"></div></div>
      <div class="toasts" id="toasts" aria-live="polite"></div>
      <canvas class="fx" id="fx"></canvas>`;
    this.fx = new Particles($('#fx'));
    this.fx.enabled = this.settings.effects;
    this.bind();
    const fill = $('#loading-fill');
    const steps = ['Preparing the city…', 'Lighting the skyline…', 'Polishing the brass…', 'Fuelling the van…'];
    await preload((p) => {
      fill.style.width = Math.round(p * 100) + '%';
      $('#loading-text').textContent = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
    });
    this.state = loadCampaign(this.storage);
    // Give the loading animation one beat so it reads as intentional, not a flash.
    await new Promise((r) => setTimeout(r, 450));
    $('#loading').classList.add('is-done');
    setTimeout(() => $('#loading') && $('#loading').remove(), 700);
    this.showIntro();
  }

  // ---------------------------------------------------------------- screens
  showIntro() {
    const bg = backgroundUrl('bg-intro');
    const screen = $('#screen');
    screen.className = 'screen screen-intro';
    screen.innerHTML = `
      <div class="intro-bg">${bg ? `<img src="${bg}" alt="">` : `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" class="intro-skyline">${skylineLayers(1200, 600, 31, 3)}</svg>`}</div>
      <div class="intro-sun"></div><canvas class="intro-smoke" id="intro-smoke"></canvas>
      <div class="intro-content">
        <div class="logo-mark big">${logo()}</div>
        <h1 class="intro-title"><span>SMOKE WARS</span></h1>
        <p class="intro-sub">EMPIRE EDITION</p>
        <p class="intro-tag">From one old van to a $10 million tobacco empire.</p>
        <div class="intro-actions">
          ${this.state ? `<button class="btn btn-gold btn-lg" data-action="continue">${icon('play')}<span>Continue · Week ${this.state.week}</span></button><button class="btn btn-ghost" data-action="new-campaign">${icon('next')}<span>New campaign</span></button>` : `<button class="btn btn-gold btn-lg" data-action="begin">${icon('play')}<span>Tap to begin</span></button>`}
        </div>
        <p class="intro-legal">A fictional business strategy game for adults. No real tobacco products are sold or promoted.</p>
      </div>
      <button class="icon-btn intro-settings" data-action="settings" aria-label="Settings">${icon('settings')}</button>`;
    this.stopAmbient = ambientSmoke($('#intro-smoke'));
  }

  leaveIntro() {
    if (this.stopAmbient) this.stopAmbient();
    this.stopAmbient = null;
  }

  showFactions() {
    this.leaveIntro();
    const screen = $('#screen');
    screen.className = 'screen screen-faction fade-in';
    screen.innerHTML = V.factionSelect(this.selectedFaction);
  }

  showGame() {
    this.leaveIntro();
    const screen = $('#screen');
    screen.className = 'screen screen-game fade-in';
    screen.innerHTML = `<header class="hud" id="hud"></header><nav class="nav" id="nav"></nav><main class="content" id="content"></main>
      <div class="dock"><button class="btn btn-gold btn-next" id="next-week" data-action="next-week">${icon('next')}<span>Advance week</span></button></div>`;
    this.renderGame(true);
    if (this.state.pendingEvent) this.openEvent(V.findEvent(this.state.pendingEvent.id), this.state.lastReport);
    else if (this.state.status !== 'active') this.openModal(V.endSheet(this.state), 'end');
  }

  renderGame(full = false) {
    const s = this.state;
    const hud = $('#hud');
    if (!hud) return;
    const prev = this.lastHud;
    hud.innerHTML = V.hud(s);
    const worth = E.netWorth(s), net = E.weeklyBreakdown(s).net;
    // Animate the headline numbers from their previous values.
    if (prev) {
      const set = (k, from, to, fmt) => {
        const el = hud.querySelector(`[data-count="${k}"]`);
        el.textContent = fmt(from);
        countTo(el, from, fmt, 0);
        countTo(el, to, fmt);
      };
      set('cash', prev.cash, s.cash, money);
      set('worth', prev.worth, worth, compact);
      set('net', prev.net, net, compact);
    }
    this.lastHud = { cash: s.cash, worth, net };
    $('#nav').innerHTML = V.nav(this.tab);
    const content = $('#content');
    const views = { map: () => V.mapView(s, this.selectedPlot), market: () => V.marketView(s), empire: () => V.empireView(s), dealer: () => V.dealerView(s), finance: () => V.financeView(s) };
    content.innerHTML = views[this.tab]();
    if (full) content.classList.add('tab-enter');
    const next = $('#next-week');
    next.disabled = s.status !== 'active' || !!s.pendingEvent;
    next.querySelector('span').textContent = s.status === 'active' ? `Advance to week ${s.week + 1}` : 'Campaign complete';
    if (this.modal && this.modal.kind === 'prop') $('#modal-sheet').innerHTML = closeBtn() + V.propertySheet(s, this.modal.i);
  }

  switchTab(tab) {
    if (tab === this.tab) return;
    this.tab = tab;
    this.audio.play('tab');
    const content = $('#content');
    content.classList.remove('tab-enter');
    void content.offsetWidth;
    this.renderGame(true);
    content.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- modals & toasts
  openModal(html, kind, extra = {}) {
    this.modal = { kind, ...extra };
    const layer = $('#modal');
    $('#modal-sheet').innerHTML = closeBtn() + html;
    $('#modal-sheet').className = 'modal-sheet sheet-' + kind;
    layer.hidden = false;
    requestAnimationFrame(() => layer.classList.add('open'));
  }

  closeModal() {
    if (!this.modal) return false;
    if (this.state && this.state.pendingEvent && this.modal.kind === 'event') return true; // must choose
    const layer = $('#modal');
    layer.classList.remove('open');
    this.modal = null;
    setTimeout(() => {
      if (!this.modal) layer.hidden = true;
    }, 250);
    if (this.selectedPlot >= 0) {
      this.selectedPlot = -1;
      if (this.tab === 'map') this.renderGame();
    }
    return true;
  }

  forceCloseModal() {
    this.modal = null;
    $('#modal').classList.remove('open');
    $('#modal').hidden = true;
  }

  // In-game confirmation dialog (WebView does not show window.confirm without extra plumbing).
  confirm(text, yesLabel, onYes) {
    this.pendingConfirm = onYes;
    this.openModal(`<div class="sheet-head"><h2>Are you sure?</h2><p>${text.replace(/[<>&]/g, '')}</p></div><div class="sheet-actions"><button class="btn btn-danger" data-action="confirm-yes"><span>${yesLabel}</span></button><button class="btn btn-ghost" data-action="close-modal"><span>Cancel</span></button></div>`, 'confirm');
  }

  openEvent(ev, report) {
    if (!ev) return;
    this.audio.play('event');
    this.openModal(V.eventSheet(this.state, ev, report), 'event');
  }

  toast(text, kind = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + kind;
    t.textContent = text;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2400);
    setTimeout(() => t.remove(), 2900);
  }

  // ---------------------------------------------------------------- actions
  persist() {
    if (!saveCampaign(this.storage, this.state)) this.toast('Could not save progress: storage unavailable.', 'bad');
  }

  result(res, okSound, origin) {
    if (!res.ok) {
      this.audio.play('error');
      this.toast(res.reason, 'bad');
      return false;
    }
    this.audio.play(okSound);
    if (origin) {
      const r = origin.getBoundingClientRect();
      this.fx.burst(r.left + r.width / 2, r.top + r.height / 2);
    }
    this.persist();
    this.renderGame();
    return true;
  }

  act(action, i, el) {
    const s = this.state;
    switch (action) {
      case 'begin':
        this.showFactions();
        break;
      case 'continue':
        this.showGame();
        break;
      case 'pick-faction':
        this.selectedFaction = i;
        this.audio.play('click');
        $('#screen').innerHTML = V.factionSelect(i);
        break;
      case 'start-campaign':
        if (this.selectedFaction < 0) return;
        this.state = E.createCampaign(this.selectedFaction);
        this.tab = 'map';
        this.lastHud = null;
        this.persist();
        this.audio.play('whoosh');
        this.showGame();
        this.toast('Welcome to the trade, ' + FACTIONS[this.selectedFaction].name + '.');
        break;
      case 'tab':
        this.closeModal();
        this.switchTab(el.dataset.tab);
        break;
      case 'open-prop':
        if (el.closest('button') && el.closest('button') !== el) return;
        this.audio.play('click');
        this.openModal(V.propertySheet(s, i), 'prop', { i });
        break;
      case 'buy':
        if (this.result(E.buyProperty(s, i), 'buy', el)) {
          this.toast('Acquired ' + PROPERTIES[i].name + '.', 'good');
          this.fx.smoke(innerWidth / 2, innerHeight * 0.7);
        }
        break;
      case 'upgrade': {
        const res = E.upgradeProperty(s, i);
        if (this.result(res, 'upgrade', el)) this.toast(PROPERTIES[i].name + ' is now level ' + res.level + '.', 'good');
        break;
      }
      case 'sell': {
        this.confirm('Sell ' + PROPERTIES[i].name + ' for ' + money(E.sellValue(s, E.owned(s, i))) + '?', 'Sell property', () => {
          if (this.result(E.sellProperty(s, i), 'cash', el)) this.toast('Sold ' + PROPERTIES[i].name + '.', 'good');
        });
        break;
      }
      case 'vehicle':
        if (this.result(E.buyVehicle(s, i), 'vehicle', el)) this.toast('Your ' + VEHICLES[i].name + ' is ready.', 'good');
        break;
      case 'next-week': {
        const res = E.advanceWeek(s);
        if (!res.ok) return this.result(res);
        this.persist();
        this.audio.play('cash');
        this.fx.coins(el, $('#stat-cash'), 8);
        this.renderGame();
        if (s.pendingEvent || res.event.id !== 'stable') this.openEvent(res.event, res.report);
        else this.toast('Week ' + s.week + ': net ' + money(res.report.breakdown.net), res.report.breakdown.net >= 0 ? 'good' : 'bad');
        if (s.status !== 'active') this.finish();
        break;
      }
      case 'choose': {
        const res = E.resolveEvent(s, i);
        if (!res.ok) return this.result(res);
        this.persist();
        this.audio.play(i === 0 ? 'buy' : 'click');
        this.forceCloseModal();
        this.renderGame();
        if (s.status !== 'active') this.finish();
        break;
      }
      case 'close-modal':
        this.audio.play('click');
        this.closeModal();
        break;
      case 'settings':
        this.audio.play('click');
        this.openModal(V.settingsSheet(this.settings, !!this.state && !!$('#hud')), 'settings');
        break;
      case 'new-campaign':
        if (this.state && this.state.status === 'active') this.confirm('Abandon the current campaign? This cannot be undone.', 'Abandon campaign', () => this.act('new-campaign-confirmed'));
        else this.act('new-campaign-confirmed');
        break;
      case 'confirm-yes': {
        const fn = this.pendingConfirm;
        this.pendingConfirm = null;
        this.forceCloseModal();
        if (fn) fn();
        break;
      }
      case 'new-campaign-confirmed':
        clearCampaign(this.storage);
        this.state = null;
        this.selectedFaction = -1;
        this.forceCloseModal();
        this.showFactions();
        break;
      default:
        break;
    }
  }

  finish() {
    const s = this.state;
    setTimeout(() => {
      if (s.status === 'won') {
        this.audio.play('victory');
        for (let k = 0; k < 4; k++) setTimeout(() => this.fx.burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.2 + Math.random() * 0.4), { count: 60, speed: 8 }), k * 350);
      }
      this.openModal(V.endSheet(s), 'end');
    }, this.modal ? 1600 : 300);
  }

  // ---------------------------------------------------------------- input
  bind() {
    this.root.addEventListener('click', (e) => {
      this.audio.unlock();
      const plot = e.target.closest('[data-plot]');
      if (plot && this.state) {
        const i = +plot.dataset.plot;
        this.selectedPlot = i;
        this.audio.play('click');
        this.openModal(V.propertySheet(this.state, i), 'prop', { i });
        return;
      }
      const el = e.target.closest('[data-action]');
      if (!el || el.disabled) return;
      e.stopPropagation();
      this.act(el.dataset.action, el.dataset.i !== undefined ? +el.dataset.i : -1, el);
    });
    this.root.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-plot],[tabindex="0"][data-action]')) {
        e.preventDefault();
        e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
      if (e.key === 'Escape') this.back();
    });
    this.root.addEventListener('input', (e) => {
      const key = e.target.dataset.setting;
      if (!key) return;
      if (e.target.type === 'checkbox') this.settings[key] = e.target.checked;
      else {
        this.settings[key] = +e.target.value / 100;
        const out = e.target.parentElement.querySelector('output');
        if (out) out.textContent = e.target.value;
      }
      this.fx.enabled = this.settings.effects;
      this.audio.apply();
      this.saveSettings();
    });
    document.addEventListener('visibilitychange', () => (document.hidden ? this.audio.suspend() : this.audio.resume()));
  }

  // Android back button / Escape. Returns true if handled in-game.
  back() {
    if (this.modal) return this.closeModal();
    if ($('#hud') && this.tab !== 'map') {
      this.switchTab('map');
      return true;
    }
    if ($('.screen-faction')) {
      this.showIntro();
      return true;
    }
    if ($('#hud')) {
      this.showIntro();
      return true;
    }
    return false;
  }
}

function closeBtn() {
  return `<button class="icon-btn modal-close" data-action="close-modal" aria-label="Close">${icon('close')}</button>`;
}

function logo() {
  return `<svg viewBox="0 0 120 120" class="logo" aria-hidden="true"><defs><linearGradient id="logoGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.5" stop-color="#e2b04f"/><stop offset="1" stop-color="#7d5314"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="#0b0b0e" stroke="url(#logoGold)" stroke-width="3"/><circle cx="60" cy="60" r="48" fill="none" stroke="url(#logoGold)" stroke-width="0.8" opacity="0.6"/>
  <path d="M30,74 h52 a4,4 0 0 1 0,8 h-52 z" fill="#e9e3da"/><path d="M82,74 h8 v8 h-8z" fill="#c98a3c"/><circle cx="91" cy="78" r="3" fill="#ff7a2a"/>
  <path d="M92,70 c-6,-10 8,-14 2,-24 s6,-12 2,-20" stroke="url(#logoGold)" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M34,62 L40,40 L50,54 L60,34 L70,54 L80,40 L86,62 Z" fill="url(#logoGold)"/></svg>`;
}

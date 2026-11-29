import { I, T } from './i18n.js';
import { toast } from './loop.js';
import { rt } from './runtime.js';
import { SC } from './scenes.js';
import { S } from './state.js';
import { $ } from './util.js';

/* feedback: vendor/feedback-kit loaded on first use (ES modules need http, not file://). Context = settings and scene only, no personal data. */
const FB_REPO = 'bremondr/photo-sim';
const FE = k => I.en[k] ?? k; // issue rows stay English for the developer
function fbContext() {
  const sc = SC();
  const sh = S.t >= 0.3 ? S.t.toFixed(1) + ' s' : '1/' + Math.round(1 / S.t);
  const pos = p => p.x.toFixed(1) + ', ' + p.z.toFixed(1) + ' m';
  const rows = [
    [FE('fbScene'), sc.place + ' · ' + sc.cond],
    [
      FE('fbCam'),
      `${S.f} mm · f/${S.N.toFixed(1)} · ${sh} · ISO ${S.iso} · WB ${S.wb} K · ${S.handheld ? FE('handheld') : FE('tripod')}`
    ],
    [
      FE('fbSubj'),
      `${S.moving ? FE('moving') : FE('still')} · ${FE('inFocus')} ${S.focus.mode === 'subj' ? 'subj' : S.focus.d.toFixed(1) + ' m'}`
    ],
    [FE('fbLight'), `EV ${S.lightEV >= 0 ? '+' : ''}${S.lightEV} · ${S.lightK} K · sun ${Math.round(S.sunAz)}°`],
    [FE('fbView'), `${S.view} · cam ${pos(S.cam)} · subj ${pos(S.subj)} · level ${S.level}`]
  ];
  return { sc, rows };
}
let fbKit = null;
export async function openFeedback() {
  $('#menuPop').classList.remove('open');
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  try {
    if (!fbKit) {
      const m = await import('../vendor/feedback-kit/kit.js');
      fbKit = m.createFeedback({
        repo: FB_REPO,
        labels: ['feedback'],
        language: rt.lang,
        footer: T('fbFooter'),
        page: { area: 'screen' },
        capture: 'button',
        describe: () => {
          const c = fbContext();
          return {
            subtitle: T('fbSub') + ' · ' + c.sc.place + ' ' + c.sc.cond,
            fileName: 'feedback-photo-sim.png',
            issue: { title: 'Feedback: Photo Sim ' + c.sc.place + ' ' + c.sc.cond, sections: [], rows: c.rows }
          };
        }
      });
      fbKit.lang = rt.lang;
    }
    if (fbKit.lang !== rt.lang) {
      document.querySelectorAll('.fk').forEach(n => n.remove());
      fbKit = null;
      return openFeedback();
    }
    if (navigator.onLine === false) toast(T('fbOffline'));
    fbKit.open();
  } catch (e) {
    fbKit = null;
    toast(T('fbNoModule'));
  }
}
$('#menuBtn').onclick = e => {
  e.stopPropagation();
  const p = $('#menuPop'),
    o = p.classList.toggle('open');
  $('#menuBtn').setAttribute('aria-expanded', o);
  if (o) $('#fbOpen').focus();
};
$('#fbOpen').onclick = openFeedback;
document.addEventListener('click', e => {
  if (!e.target.closest('#menuPop')) $('#menuPop').classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') $('#menuPop').classList.remove('open');
  else if (
    (e.key === 'f' || e.key === 'F') &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.target.closest('input,textarea,select,[contenteditable],.fk') &&
    !document.querySelector('.fk:not([hidden])')
  ) {
    e.preventDefault();
    openFeedback();
  }
});

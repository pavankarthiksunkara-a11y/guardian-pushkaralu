const T = {
  en: {
    appName: "Pushkaralu Safety", home: "Home",
    register: "Register family", registerDesc: "At the tag counter: issue one QR per family",
    scan: "Scan checkpoint", scanDesc: "At a checkpost: scan a family QR and count members",
    control: "Control room", controlDesc: "See open missing cases and the last counter passed",
    regTitle: "Register a family", ghat: "Ghat", headName: "Family head name", phone: "Mobile number",
    aadhaar: "Aadhaar number", aadhaarNote: "Only a secure hash and the last 4 digits are saved. The full number is never stored.",
    members: "Family members", addMember: "Add member", name: "Name", age: "Age", gender: "Gender",
    male: "Male", female: "Female", other: "Other", remove: "Remove", createQR: "Create family QR",
    qrReady: "QR ready", print: "Print", newFamily: "Register another family", total: "Total members",
    scanTitle: "Scan checkpoint", checkpoint: "Checkpoint", volunteerId: "Volunteer ID",
    present: "Members present now", confirm: "Confirm scan", cancel: "Cancel", child: "Child",
    recorded: "Scan recorded", mismatch: "Headcount mismatch. Alert raised.", reportMissing: "Report missing",
    reported: "Missing report sent to the control room", invalid: "Invalid QR",
    controlTitle: "Missing cases", person: "Missing person", head: "Family head",
    lastCounter: "Last counter departed", lastSeen: "Last seen", markFound: "Mark found",
    none: "No open missing cases", updated: "Updated",
    errCheck: "Check Aadhaar (12 digits), mobile (10 digits) and every member's name and age.",
    errServer: "Could not save. Try again.", errDup: "This Aadhaar already has an active family QR.",
    errCamera: "Camera not available. Allow camera access and use HTTPS."
  },
  te: {
    appName: "పుష్కరాల భద్రత", home: "హోమ్",
    register: "కుటుంబ నమోదు", registerDesc: "ట్యాగ్ కౌంటర్ వద్ద: ప్రతి కుటుంబానికి ఒక QR జారీ చేయండి",
    scan: "చెక్‌పోస్ట్ స్కాన్", scanDesc: "చెక్‌పోస్ట్ వద్ద: కుటుంబ QR స్కాన్ చేసి సభ్యులను లెక్కించండి",
    control: "కంట్రోల్ రూమ్", controlDesc: "తెరిచి ఉన్న తప్పిపోయిన కేసులు మరియు చివరి కౌంటర్ చూడండి",
    regTitle: "కుటుంబాన్ని నమోదు చేయండి", ghat: "ఘాట్", headName: "కుటుంబ పెద్ద పేరు", phone: "మొబైల్ నంబర్",
    aadhaar: "ఆధార్ నంబర్", aadhaarNote: "సురక్షిత హాష్ మరియు చివరి 4 అంకెలు మాత్రమే నిల్వ అవుతాయి. పూర్తి నంబర్ నిల్వ చేయబడదు.",
    members: "కుటుంబ సభ్యులు", addMember: "సభ్యుడిని చేర్చండి", name: "పేరు", age: "వయసు", gender: "లింగం",
    male: "పురుషుడు", female: "స్త్రీ", other: "ఇతర", remove: "తొలగించు", createQR: "కుటుంబ QR సృష్టించండి",
    qrReady: "QR సిద్ధం", print: "ప్రింట్", newFamily: "మరో కుటుంబాన్ని నమోదు చేయండి", total: "మొత్తం సభ్యులు",
    scanTitle: "చెక్‌పోస్ట్ స్కాన్", checkpoint: "చెక్‌పోస్ట్", volunteerId: "వాలంటీర్ ID",
    present: "ప్రస్తుతం ఉన్న సభ్యులు", confirm: "స్కాన్ నిర్ధారించండి", cancel: "రద్దు", child: "చిన్నారి",
    recorded: "స్కాన్ నమోదైంది", mismatch: "సభ్యుల సంఖ్య సరిపోలేదు. అలర్ట్ పంపబడింది.", reportMissing: "తప్పిపోయినట్లు నివేదించు",
    reported: "తప్పిపోయిన నివేదిక కంట్రోల్ రూమ్‌కు పంపబడింది", invalid: "చెల్లని QR",
    controlTitle: "తప్పిపోయిన కేసులు", person: "తప్పిపోయిన వ్యక్తి", head: "కుటుంబ పెద్ద",
    lastCounter: "చివరిగా దాటిన కౌంటర్", lastSeen: "చివరిసారి చూసిన సమయం", markFound: "దొరికారు",
    none: "తెరిచి ఉన్న కేసులు లేవు", updated: "నవీకరించబడింది",
    errCheck: "ఆధార్ (12 అంకెలు), మొబైల్ (10 అంకెలు) మరియు ప్రతి సభ్యుని పేరు, వయసు సరిచూడండి.",
    errServer: "సేవ్ చేయలేకపోయాం. మళ్లీ ప్రయత్నించండి.", errDup: "ఈ ఆధార్‌కు ఇప్పటికే క్రియాశీల కుటుంబ QR ఉంది.",
    errCamera: "కెమెరా అందుబాటులో లేదు. కెమెరా అనుమతి ఇవ్వండి, HTTPS ఉపయోగించండి."
  }
};

let lang = 'te';
try { lang = localStorage.getItem('lang') || 'te'; } catch (e) {}

const $ = id => document.getElementById(id);
const t = k => (T[lang] && T[lang][k]) || T.en[k] || k;

function translate(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
}

function say(el, key, cls) {
  el.dataset.i18n = key;
  el.className = 'msg ' + (cls || '');
  translate(el.parentNode);
}

function applyLang() {
  document.documentElement.lang = lang;
  translate();
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.dispatchEvent(new Event('langchange'));
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (!b) return;
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch (_) {}
  applyLang();
});

document.addEventListener('DOMContentLoaded', applyLang);

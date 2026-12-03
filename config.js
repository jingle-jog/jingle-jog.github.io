// ============================================================
//  JINGLE JOG — settings
//  1. Paste your Firebase web config below (see README.md).
//  2. Leave it as-is to run in DEMO mode (data saved only on this device).
// ============================================================
window.JJ_CONFIG = {
  firebase: {
    apiKey: "AIzaSyBw9FTlY70_58p_gw-E9MowDoAh9YWC3Ds",
    authDomain: "jingle-jog.firebaseapp.com",
    projectId: "jingle-jog",
    appId: "1:167432678733:web:b40b5fdce7b75424469b04"
  },

  // Year of the advent calendar. null = the current year.
  adventYear: null,

  // Ask for an invite code when someone creates an account.
  // The real code lives in firestore.rules (change it there too).
  requireInvite: false
};

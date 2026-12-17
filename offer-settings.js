/* ─────────────────────────────────────────────────────────────
   TEASY: "DONE FOR YOU" OFFER SETTINGS

   This is the only file you need to edit to switch the offer on.
   Open it in Notepad (or any text editor), change the values between
   the quote marks, save, and upload the folder again.

   Leave a setting as "" (two quote marks, nothing inside) to skip it.
   While no way of reaching you is filled in below, the offer stays
   completely hidden, so nothing broken is ever shown to visitors.
   ───────────────────────────────────────────────────────────── */

window.TEASY_OFFER = {

  /* true = the offer can appear, false = it is switched off */
  enabled: true,

  /* ── HOW SHOULD REQUESTS REACH YOU? Fill in at least ONE of these ──

     1. email: the simplest. When a visitor sends a request, their own email
        app opens with the message ready to send to this address.
        Example:  email: "hello@teasy.io",

     2. formspreeUrl: requests land straight in your inbox, nothing opens on
        the visitor's side. Sign up free at formspree.io, create a form, and
        paste the form address here.
        Example:  formspreeUrl: "https://formspree.io/f/abcdwxyz",

     3. web3formsKey: same idea. Get a free key at web3forms.com by entering
        your email, then paste the key here.
        Example:  web3formsKey: "a1b2c3d4-0000-1111-2222-abcdefabcdef",

     4. whatsapp: adds a "Chat on WhatsApp" button. Use the full number with the
        country code, digits only, no + or spaces.
        Example:  whatsapp: "2348012345678",
  */
  email: "adsbetadigitals@gmail.com",
  formspreeUrl: "",
  web3formsKey: "",


  /* ── WHAT THE VISITOR SEES ── */

  /* Shown as "Edits from $49". Leave "" to hide the price line. */
  priceFrom: "$69",

  /* "We'll reply within ..."  Only promise what you can really keep! */
  replyWithin: "24 hours",

  /* After a visitor says "No thanks", wait this many days before asking again */
  daysBeforeAskingAgain: 14
};

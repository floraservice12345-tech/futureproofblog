/* =====================================================================
   TORAN SETTINGS. This is the only file you ever need to change.
   Everything here is public, so never put a password or key in it.
   ===================================================================== */
window.TORAN = {
  /* Your UPI ID, between the quotes. Example: 'yourname@okhdfcbank'
     While it is empty, customers order on WhatsApp and you send them the
     payment details there. */
  upi: '',
  payee: 'Toran',                      // the name shown in the customer's UPI app

  wa: '919540528064',                  // WhatsApp number that receives orders: 91 + ten digits
  price: 299,                          // rupees for one invitation. If you change it, also change PRICE in netlify/functions/toran.mjs

  site: 'https://futureproofblog.in',  // change this if Toran gets its own domain
  img: '/toran/img/'
};

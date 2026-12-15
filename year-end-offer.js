/* December offer (50% off services above Rs 1,000): visible only to 31 Dec 2026, India time.
   Outside that window nothing here runs, so the offer cannot linger past its end date. */
(function () {
  var START = '2026-11-11';
  var END = '2026-12-31';
  var today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  if (today < START || today > END) return;
  document.documentElement.classList.add('ye-offer-active');

  var CAMPAIGN = 'DEC50';
  // Tag every enquiry from this offer so it can be told apart in the inbox.
  document.querySelectorAll(
    'form[name="project-brief"], form[name="quick-service-request"], form[name="resume-brief"]'
  ).forEach(function (form) {
    var campaign = form.querySelector('input[name="campaign"]');
    if (campaign && !campaign.value) campaign.value = CAMPAIGN;
  });

})();

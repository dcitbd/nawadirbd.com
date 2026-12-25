/**
 * NAWADIR BD — Free Gmail Sender Webhook (Google Apps Script)
 * Deploy this once under abdullahsaymon2@gmail.com:
 *   1. Open https://script.google.com -> New Project -> paste this code.
 *   2. Click Deploy -> New deployment -> Select type: Web app
 *      - Execute as: Me (abdullahsaymon2@gmail.com)
 *      - Who has access: Anyone
 *   3. Copy the Web App URL and add it in Cloudflare Worker Variables/Secrets as:
 *      GMAIL_WEBHOOK_URL = <your web app url>
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    if (!data.to || !data.subject) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Missing to/subject' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var opts = {
      name: data.fromName || 'NAWADIR BD',
      htmlBody: data.html || ''
    };
    if (data.replyTo) opts.replyTo = data.replyTo;
    GmailApp.sendEmail(data.to, data.subject, data.text || 'Please view this email in an HTML-capable client.', opts);
    return ContentService.createTextOutput(JSON.stringify({ ok: true, provider: 'gmail-apps-script' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

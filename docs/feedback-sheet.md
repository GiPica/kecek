# Connect feedback to a Google Sheet

1. Create a new Google Sheet. In row 1, add the headings: Date, Dialect, Rating, Reasons, Sentence, Translation, Correction.
2. In the sheet, open **Extensions > Apps Script** and replace the code with:

   ```js
   function doPost(e) {
     const f = JSON.parse(e.postData.contents);
     SpreadsheetApp.getActiveSpreadsheet()
       .getSheets()[0]
       .appendRow([new Date(), f.dialect, f.rating, f.reasons, f.text, f.translation, f.correction]);
     return ContentService.createTextOutput("ok");
   }
   ```

3. Choose **Deploy > New deployment > Web app**. Set **Execute as** to yourself and **Who has access** to **Anyone**, then authorise it.
4. Copy the URL ending in `/exec` into `.env.local` (and later into a Cloudflare secret):

   ```
   FEEDBACK_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   ```

5. Restart `npm run dev`, send one test from the app and check that a row appears.

Keep the URL private: anyone who has it can add rows. Without it, Send shows "That didn't send".

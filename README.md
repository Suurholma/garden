# Garden 2027

A shared garden checklist for two people: jobs by month, bed plan, watering log, harvest log and warnings for frost, heat, wind and blight.
It is a plain web page. GitHub Pages shows it, and Firebase Firestore (free plan) keeps it the same on both phones.
Weather comes from SMHI open data. Without Firebase it still works, on one phone only.

This folder is public once it is on GitHub. Never write names, addresses or the garden code in it.

## Set up sharing (about once, on a computer)

The names in the Firebase console change now and then, so look for the closest match.

### 1. Firebase
1. Go to https://console.firebase.google.com and sign in. Choose **Create a project**. Pick a name that says nothing about where the garden is, because it becomes public. Say no to Google Analytics.
2. In the left menu: **Databases & Storage**, **Firestore**, **Create database**. Edition: **Standard**. Database ID: leave `(default)`. Location: in Europe (it can't be changed later). Start in **production mode**.
3. Open the **Rules** tab in Firestore. Replace everything with the text in `firestore.rules`, and choose **Publish**.
4. Open the **Data** tab and choose **Start collection**. Collection ID: `gardens`. Document ID: choose **Auto-ID**. Add one field: `name`, type string, value `garden`. Save.
5. The long document ID you just got is the **garden code**. Copy it to a safe place, such as a password manager. Anyone who has it can read and change the garden.
6. In the left menu: **Security**, **Authentication**, **Get started**. Open the **Sign-in method** tab and turn on **Anonymous**. Nobody needs an account or a password.
7. Go to **Project Overview**, **Add app**, and choose the web icon `</>`. Give it a name and skip Hosting. Copy the four values `apiKey`, `authDomain`, `projectId` and `appId` into `config.js`. They are public by design. The rules and the garden code protect the data.

Stay on the free plan (Spark). It needs no payment card. If the daily limit is reached, sync stops until the next day.

### 2. GitHub
1. Make a new **public** repository and put everything in this folder in it.
2. **Settings**, **Pages**: deploy from the branch `main`, folder `/ (root)`. The address appears there after a minute or two.
3. For frost e-mails: open the **Actions** tab and turn workflows on. Run **Frost warning** once by hand: that always makes a test message, in any season. Then choose **Watch**, **Custom**, **Issues** on the repository, and check that e-mail is on under **Watching** in your GitHub notification settings. The colony neighbour can do the same with an own GitHub account.

GitHub switches off the daily frost check after 60 days without changes in the repository. It sends an e-mail first. Turn it on again under Actions. Do that every April.

### 3. The phones
1. Open the address on your phone. Write your name and the garden code.
2. Tap **Shared** at the top right, then **Send the link**. Send it only to the person you share with. The link holds the code.
3. Add the page to the home screen. On iPhone, do this first and then open the app from the home screen: it keeps its own data, so the name and the code must be written there again.

### If the code gets out
In Firestore, make a new document in `gardens` with Auto-ID, and use that code on both phones. The old ticks don't move over. Then delete the old document and the lists under it.

## Good to know
- Ticks, crop choices and notes keep one value each. If two people write in the same note at the same time, the last one wins.
- Watering, checks and harvest are separate entries, so nothing is overwritten.
- The watering advice is a rule of thumb (FAO-56). Feel the soil. "Still damp" corrects it.
- The frost limits are a cautious rule of our own, not an official warning. In old spring data from Landvetter the forecast limits caught 104 of 111 frost nights. That test used measured temperatures, not forecasts, so expect some more misses.

## Testing
- `node --test tests/advice.test.mjs` checks the weather and watering rules, and `tests/sw.test.mjs` the offline copy.
- `node tests/dev-server.mjs` opens the app on this computer with made-up weather and a stand-in for Firebase. It does not test the real rules.
- `node tests/live-server.mjs` opens the app on this computer with the real Firebase project and real weather.

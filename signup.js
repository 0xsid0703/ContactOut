const puppeteer = require ('puppeteer');
const fs = require ('fs');
const path = require ('path');
const FULLNAME = 'Daniel Matthew';
const PASSWORD = '12345678';
async function SignUp (fullname, email, password) {
  const browser = await puppeteer.launch ({
    headless: false, // Set to true if you want headless mode
    args: [
      '--disable-application-cache',
      '--disable-cache',
      '--disable-cookies',
    ],
  });

  const page = await browser.newPage ();

  // Go to the URL
  await page.goto ('https://payrib.com/sign-up');
  await page.waitForSelector ('input[name="fullname"]');

  await page.type ('input[name="fullname"]', fullname);
  await page.type ('input[name="email"]', email);
  await page.type ('input[name="password"]', password);
  await page.evaluate (() => {
    const xpath =
      '//button[contains(@class, "btn") and contains(@class, "btn--theme") and contains(@class, "hover--theme") and contains(@class, "submit") and text()="Create Account"]';
    const xpathResult = document.evaluate (
      xpath,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    );
    const button = xpathResult.singleNodeValue;
    if (button) {
      button.click ();
    }
  });
  console.log ('Successfully registered: ', email);
  await browser.close ();
}
(async () => {
  const emailFilePath = path.join (__dirname, 'email', 'email.json');
  if (!fs.existsSync (path.dirname (emailFilePath))) {
    fs.mkdirSync (path.dirname (emailFilePath), {recursive: true});
  }

  // Initialize the JSON file with an empty array if it doesn't exist
  let emails = [];
  if (fs.existsSync (emailFilePath)) {
    emails = JSON.parse (fs.readFileSync (emailFilePath, 'utf8'));
  } else {
    fs.writeFileSync (emailFilePath, JSON.stringify (emails, null, 4), 'utf8');
  }
  for (var email of emails) {
    console.log (`-------------------------------------`);
    await SignUp (FULLNAME, email, PASSWORD);
  }
  console.log (`Successfully registered ${emails.length} profiles`);
}) ();

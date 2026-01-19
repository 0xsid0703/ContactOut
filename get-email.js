const puppeteer = require ('puppeteer');
const fs = require ('fs');
const path = require ('path');
const EMAILNUM = 10;
// Function to fetch a single email
async function fetchEmail () {
  // Launch Puppeteer browser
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
  await page.goto ('https://www.lite14.us/10minutemail/');

  // Wait for the email element to load
  await page.waitForSelector ('#copymail');
  await page.evaluate (() => {
    window.scrollBy (0, 800);
  });
  // Get the email value
  const email = await page.$eval ('#copymail', el => el.value);
  // Close the browser
  await browser.close ();
  console.log ('Generated: ', {email});

  return email;
}

(async () => {
  // File setup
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

  // Loop to collect 200 emails
  for (let i = 0; i < EMAILNUM; i++) {
    console.log (`-----------------------------------------------------`);
    console.log (`Fetching email #${i + 1}`);

    // Fetch the email by opening and closing the browser each time
    const email = await fetchEmail ();

    // Append the email to the array and save to the JSON file
    emails.push (email);
    fs.writeFileSync (emailFilePath, JSON.stringify (emails, null, 4), 'utf8');
    console.log ('Saved: ', {email});
  }

  console.log (`Collected ${EMAILNUM} emails and saved to ${emailFilePath}`);
}) ();

const puppeteer = require ('puppeteer');
const browser = puppeteer.launch ({
headless: false, // Set to true if you want headless mode
args: [
    '--disable-application-cache',
    '--disable-cache',
    '--disable-cookies',
],
});

const page = await browser.newPage ();

// Go to the URL
await page.goto ('https://app.apollo.io/#/login?redirectTo=https%3A%2F%2Fapp.apollo.io%2F%23%2F');
await page.waitForSelector ('input[name="email"]');

await page.type ('input[name="email"]', 'markostrauss0703@gmail.com');
await page.type ('input[name="password"]', 'wkfurwkrkd73');
await page.click('button[type="submit"]');
await page.waitForNavigation({ waitUntil: "networkidle2" });
console.log ('Successfully logged in: ', 'markostrauss0703@gmail.com');
await browser.close ();
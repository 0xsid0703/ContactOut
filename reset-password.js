const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const emailAddress = [
  "dev.sgmaster03@outlook.com",
  "dev.sgmaster04@outlook.com",
  "dev.sgmaster05@outlook.com",
  "dev.sgmaster06@outlook.com",
  "dev.sgmaster07@outlook.com",
  "dev.sgmaster08@outlook.com",
  "dev.sgmaster09@outlook.com",
  "dev.sgmaster10@outlook.com",
  "dev.sgmaster11@outlook.com",
  "dev.sgmaster12@outlook.com",
  "dev.sgmaster13@outlook.com",
  "dev.sgmaster14@outlook.com",
  "dev.sgmaster15@outlook.com",
  "dev.sgmaster16@outlook.com",
  "dev.sgmaster17@outlook.com",
  "dev.sgmaster18@outlook.com",
  "dev.sgmaster19@outlook.com",
  "dev.sgmaster20@outlook.com",
  "dev.sgmaster21@outlook.com",
  "dev.sgmaster22@outlook.com",
  "dev.sgmaster23@outlook.com",
  "dev.sgmaster24@outlook.com",
  "dev.sgmaster25@outlook.com",
  "dev.sgmaster26@outlook.com",
  "dev.sgmaster27@outlook.com",
  "dev.sgmaster28@outlook.com",
  "dev.sgmaster29@outlook.com",
  "dev.sgmaster30@outlook.com",
  "dev.sgmaster31@outlook.com",
  "dev.sgmaster32@outlook.com",
  "dev.sgmaster33@outlook.com",
  "dev.sgmaster34@outlook.com",
  "dev.sgmaster35@outlook.com",
  "dev.sgmaster36@outlook.com",
  "dev.sgmaster37@outlook.com",
  "dev.sgmaster38@outlook.com",
  "dev.sgmaster39@outlook.com",
  "dev.sgmaster40@outlook.com",
  "dev.sgmaster41@outlook.com",
  "dev.sgmaster42@outlook.com",
  "dev.sgmaster43@outlook.com",
  "dev.sgmaster44@outlook.com",
  "dev.sgmaster45@outlook.com",
  "dev.sgmaster46@outlook.com",
  "dev.sgmaster47@outlook.com",
  "dev.sgmaster48@outlook.com",
  "dev.sgmaster49@outlook.com",
  "dev.sgmaster50@outlook.com",
];

async function ResetPassword(email) {
  const browser = await puppeteer.launch({
    headless: false, // Set to true if you want headless mode
    args: [
      "--disable-application-cache",
      "--disable-cache",
      "--disable-cookies",
    ],
  });

  const page = await browser.newPage();

  // Go to the URL
  await page.goto("https://contactout.com/password/reset");
  await page.waitForSelector('input[name="email"]');

  await page.type('input[name="email"]', email);
  await page.waitForSelector('button[type="submit"]');
  await page.click('button[type="submit"]');

  console.log("Successfully sent reset password link to:", email);
  await sleep(5000);
  await browser.close();
}
(async () => {
  for (var email of emailAddress) {
    console.log(`-------------------------------------`);
    await ResetPassword(email);
    await sleep(60000);
  }
})();

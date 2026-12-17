const { spawn } = require("node:child_process");
const fs = require("fs");
const path = require("path");
const { createInterface } = require("node:readline/promises");

const password = "neymar1125$";
const emailAddress = ["dennis1023stephens@gmail.com"];

const LOGIN_URL = "https://contactout.com/login";
const LINK_FILE = path.join(__dirname, "link.txt");
const RESULT_FILE = path.join(__dirname, "result.txt");
const CONTACT_LIST_SELECTOR =
  "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden";
const CONTACT_CARD_SELECTOR = `${CONTACT_LIST_SELECTOR} > div`;
const NAME_SELECTOR =
  "span.inline-block.text-base.px-2.text-gray-900.font-semibold.align-middle.truncate.cursor-pointer.hover\\:underline";
const REVEAL_SELECTOR = 'button.reveal-btn[aria-label="reveal"]';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readSearchUrl() {
  const searchUrl = fs.readFileSync(LINK_FILE, "utf8").trim();
  if (!searchUrl) {
    throw new Error("link.txt is empty. Add a ContactOut search URL first.");
  }

  const parsedUrl = new URL(searchUrl);
  if (!parsedUrl.searchParams.has("page")) {
    parsedUrl.searchParams.set("page", "1");
  }

  return parsedUrl;
}

function loadSavedEmails() {
  if (!fs.existsSync(RESULT_FILE)) return new Set();

  const contents = fs.readFileSync(RESULT_FILE, "utf8");
  const matches = contents.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  return new Set(matches.map((email) => email.toLowerCase()));
}

async function waitForManualLogin(page, accountEmail) {
  console.log("Opening ContactOut login...");
  await page.goto(LOGIN_URL, { waitUntil: "domcontentloaded" });
  if (new URL(page.url()).pathname.startsWith("/dashboard")) return;

  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    await terminal.question(
      "Solve the CAPTCHA in Chrome, then press Enter here to log in and start scraping. "
    );
  } finally {
    terminal.close();
  }

  await page.waitForSelector('input[name="email"]', { timeout: 0 });
  await page.waitForSelector('input[name="password"]', { timeout: 0 });

  await page.click('input[name="email"]', { clickCount: 3 });
  await page.type('input[name="email"]', accountEmail);
  await page.click('input[name="password"]', { clickCount: 3 });
  await page.type('input[name="password"]', password);

  await page.click('button[type="submit"]');
  console.log(
    "Login submitted. If Chrome shows another prompt, complete it there. The scraper will continue after login succeeds."
  );

  await page.waitForFunction(
    () => {
      const onLoginPage = window.location.pathname
        .toLowerCase()
        .includes("/login");
      const loginFormVisible = Boolean(
        document.querySelector('input[name="email"], input[name="password"]')
      );
      return !onLoginPage && !loginFormVisible;
    },
    { timeout: 0 }
  );

  console.log("Login successful. Starting the search...");
}

async function loadAllVisibleContacts(page) {
  await page.waitForSelector(CONTACT_LIST_SELECTOR, { timeout: 20000 });

  // ContactOut can lazy-load cards inside its scrollable results panel.
  let previousCount = -1;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const count = await page.$$eval(CONTACT_CARD_SELECTOR, (cards) => cards.length);
    if (count === previousCount) break;
    previousCount = count;

    await page.$eval(CONTACT_LIST_SELECTOR, (list) => {
      list.scrollTop = list.scrollHeight;
    });
    await sleep(750);
  }

  return page.$$eval(CONTACT_CARD_SELECTOR, (cards) => cards.length);
}

async function revealAllEmails(page, cardCount) {
  let clicked = 0;

  for (let index = 0; index < cardCount; index += 1) {
    const didClick = await page.evaluate(
      ({ cardSelector, revealSelector, cardIndex }) => {
        const card = document.querySelectorAll(cardSelector)[cardIndex];
        const revealButton = card?.querySelector(revealSelector);
        if (!revealButton) return false;
        revealButton.click();
        return true;
      },
      {
        cardSelector: CONTACT_CARD_SELECTOR,
        revealSelector: REVEAL_SELECTOR,
        cardIndex: index,
      }
    );

    if (didClick) {
      clicked += 1;
      await sleep(300);
    }
  }

  if (clicked > 0) {
    // Give ContactOut time to replace the reveal buttons with email addresses.
    await page
      .waitForFunction(
        ({ cardSelector, revealSelector }) =>
          !Array.from(document.querySelectorAll(cardSelector)).some((card) =>
            card.querySelector(revealSelector)
          ),
        { timeout: 30000 },
        { cardSelector: CONTACT_CARD_SELECTOR, revealSelector: REVEAL_SELECTOR }
      )
      .catch(() => {
        console.log(
          "Some reveal buttons are still visible; saving every email that was revealed."
        );
      });
  }
}

async function extractContacts(page) {
  return page.$$eval(
    CONTACT_CARD_SELECTOR,
    (cards, nameSelector) => {
      const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

      return cards.map((card) => {
        const name = card.querySelector(nameSelector)?.textContent.trim() || "Unknown";
        const emails = card.innerText.match(emailPattern) || [];
        return {
          name,
          emails: [...new Set(emails.map((email) => email.toLowerCase()))],
        };
      });
    },
    NAME_SELECTOR
  );
}

async function scrapeAllPages(page, initialUrl) {
  const savedEmails = loadSavedEmails();
  const seenPages = new Set();
  let currentPage = Number.parseInt(initialUrl.searchParams.get("page"), 10) || 1;
  let totalSaved = 0;

  while (true) {
    initialUrl.searchParams.set("page", String(currentPage));
    console.log(`Loading search page ${currentPage}...`);
    await page.goto(initialUrl.toString(), { waitUntil: "domcontentloaded" });

    let cardCount;
    try {
      cardCount = await loadAllVisibleContacts(page);
    } catch (error) {
      if (error.name === "TimeoutError") {
        console.log(`No results found on page ${currentPage}. Scraping complete.`);
        break;
      }
      throw error;
    }

    if (cardCount === 0) {
      console.log(`No results found on page ${currentPage}. Scraping complete.`);
      break;
    }

    const pageFingerprint = await page.$$eval(CONTACT_CARD_SELECTOR, (cards) =>
      cards.map((card) => card.innerText.trim()).join("|")
    );
    if (seenPages.has(pageFingerprint)) {
      console.log("ContactOut repeated the previous results. Scraping complete.");
      break;
    }
    seenPages.add(pageFingerprint);

    await revealAllEmails(page, cardCount);
    const contacts = await extractContacts(page);
    const newLines = [];

    for (const contact of contacts) {
      for (const email of contact.emails) {
        if (savedEmails.has(email)) continue;
        savedEmails.add(email);
        newLines.push(`${contact.name}, ${email}`);
      }
    }

    if (newLines.length > 0) {
      fs.appendFileSync(RESULT_FILE, `${newLines.join("\n")}\n`, "utf8");
      totalSaved += newLines.length;
    }

    console.log(
      `Page ${currentPage}: found ${contacts.length} contacts, saved ${newLines.length} new emails.`
    );
    currentPage += 1;
  }

  console.log(`Successfully scraped ${totalSaved} new emails to result.txt.`);
}

async function run(accountEmail) {
  const puppeteer = require("puppeteer");
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    userDataDir: path.join(process.env.LOCALAPPDATA, "ContactOut", "ChromeProfile"),
    headless: false, defaultViewport: null,
    args: ["--disable-application-cache", "--disable-cache"],
  });

  try {
    const page = (await browser.pages())[0] || await browser.newPage();

    await waitForManualLogin(page, accountEmail);
    await scrapeAllPages(page, readSearchUrl());
  } finally {
    await browser.close();
  }
}

function findChrome() {
  const chrome = [process.env.ProgramFiles, process.env.LOCALAPPDATA, process.env["ProgramFiles(x86)"]]
    .filter(Boolean)
    .map(root => path.join(root, "Google", "Chrome", "Application", "chrome.exe"))
    .find(file => fs.existsSync(file));
  if (!chrome) throw new Error("Google Chrome was not found.");
  return chrome;
}

function openRegularChrome() {
  const chrome = findChrome();
  const url = readSearchUrl();
  if (url.protocol !== "https:") throw new Error("Expected an HTTPS URL in link.txt.");
  // Let Chrome select its usual profile and keep the window open after Node exits.
  const child = spawn(chrome, ["--new-window", url.href], {
    detached: true,
    stdio: "ignore",
  });
  child.once("error", error => {
    console.error("Could not open Chrome", error.message);
    process.exitCode = 1;
  });
  child.once("spawn", () => {
    child.unref();
    console.log("Launched Chrome for manual browsing.");
    // Chrome can hand the window to an existing process and exit immediately.
    if (process.stdin.isTTY) {
      const terminal = createInterface({ input: process.stdin, output: process.stdout });
      terminal.once("line", () => terminal.close());
      terminal.once("SIGINT", () => terminal.close());
      terminal.setPrompt("Press Enter to end this session and leave Chrome open. ");
      terminal.prompt();
    }
  });
}

(async () => {
  if (process.argv.includes("--manual")) return openRegularChrome();
  for (const accountEmail of emailAddress) {
    console.log(`ContactOut account: ${accountEmail}`);
    await run(accountEmail);
  }
})().catch((error) => {
  console.error("Startup or scraping failed:", error.message);
  process.exitCode = 1;
});

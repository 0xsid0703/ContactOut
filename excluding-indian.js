const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const password = "wkfurwkrkd73";
const INDIAN_NAMES = [
    "Singh",
    "Kumar",
    "Mukherjee",
    "Khan",
    "Mondal",
    "Gupta",
    "Thakur",
    "Shetty",
    "Reddy",
    "Banerjee",
    "Chatterjee",
    "Sharma",
  ];
const emailAddress = [
  // "markostrauss0703@gmail.com",
  // "alexistanaka9@gmail.com",
  // "atanaka0703@gmail.com",
  // "alexistanaka0703@gmail.com",
  // "alextanaka00703@gmail.com",
  // "alexistanaka007@gmail.com",
  // "alexistanaka007@gmail.com",
  // "atana0703@gmail.com",
  // "alexistanaka73@gmail.com",
  // "atanaka90703@gmail.com",
  // "web0703dev@gmail.com",
  // "web0703shopify@gmail.com",
  // "matthewlee970703@gmail.com",
  // "daniel73matthew1213@gmail.com",
  // "daniel1213matthew001@gmail.com",
  // "daniel1213matthew003@gmail.com",
  // "daniel1213matthew005@gmail.com",
  // "matthew90915@gmail.com",
  // "dev.07codes@gmail.com",
  // "free.developer011@gmail.com",
  "dev.01tech.work@gmail.com",
  "code.builder56@gmail.com",
  "devsolutions.tech77@gmail.com",
  "dev.coder2400@gmail.com",
  "free.dev.55codes@gmail.com",
  "the.dev.73codes@gmail.com",
  "coder37.creations@gmail.com",
  "build.developer373@gmail.com",
  "free.code.dev737@gmail.com",
  "devproject.773codes@gmail.com",
  "devcreator7.tech3@gmail.com",
  "devhub.37work@gmail.com",
  "dev.73codework@gmail.com",
  "dev.coding.73life@gmail.com",
  "free.37dev.tech@gmail.com",
  "codeby73developer@gmail.com",
  "dev.world.77codes@gmail.com",
  "programmer.77codes@gmail.com",
  "dev.building73@gmail.com",
  "coder.33innovation@gmail.com",
  "developer.77techwork@gmail.com",
  "bernronald73@gmail.com",
];

function sleep(ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
}

function CheckIndian(name) {
  for (indian of INDIAN_NAMES) {
    if (name.toLowerCase().includes(indian.toLowerCase())) return true;
  }
  return false;
}

async function Run(email) {
  let num = -2;
  const browser = await puppeteer.launch({
    headless: false, // Set to true if you want headless mode
    args: [
      "--disable-application-cache",
      "--disable-cache",
      "--disable-cookies",
    ],
  });
  const link =
    fs.readFileSync("link.txt", "utf8") ||
    "https://contactout.com/dashboard/search?gender=male&location=New%20Zealand%7CPoland&page=1&skills=blockchain%7Ccrypto%7Cweb3%7Ccryptocurrency%7Ctokenomics%7Cdefi%7Cnft%7Cdex%7Cethereum%7Csolana%7Cpolygon%7Cstaking%7Ctoken%7Cfarming%7Cweb%20development%7Cecommerce%20development%7Cdelegation%7Cstartup%20development%7Cartificial%20intelligence&title=founder%7Cceo%7Cco-founder%7Cpartner%7Cinvestor%7Ccto%7CEntrepreneur%7CDirector";
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 }); // Set to desired dimensions
  const page_no = link.split("page=")[1].split("&")[0];
  const newPageNumber = parseInt(page_no) + 1;
  if (newPageNumber >= 100) {
    console.log("Overflow to 100 pages");
    return;
  }
  // Login
  await page.goto("https://contactout.com/login");
  await page.waitForSelector('input[name="email"]');
  await page.type('input[name="email"]', email);
  await page.type('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: "networkidle2" });
  // Go to the URL

  await page.goto(link);
  //   await page.waitForNavigation({ waitUntil: "networkidle2" });

  await page.waitForSelector(
    "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden"
  );

  const data = fs.readFileSync("email.txt", "utf8");
  const lines = data.trim().split("\n");
  const lastName = lines[lines.length - 1].split(",")[0];
  // Extract the inner divs as a list
  const nums = await page.$$eval(
    "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden > div",
    (divs, num, lastName) => {
      return divs.map(async (div) => {
        if (num === 4) {
          return;
        }
        const innerDivs = Array.from(div.querySelectorAll("div"));
        const nameElement = innerDivs[0].querySelector(
          "span.inline-block.text-base.px-2.text-gray-900.font-semibold.align-middle.truncate.cursor-pointer.hover\\:underline"
        );
        const name = nameElement ? nameElement.textContent.trim() : null;
        if (CheckIndian(name)) return;
        if (lastName != "") {
          if (name != lastName && num === -2) {
            return;
          }
          if (name === lastName && num === -2) {
            num = -1;
            return;
          }
        }
        if (lastName == "" && num == -2) num++;
        let revealElement = div.querySelector(
          `button.reveal-btn[aria-label="reveal"]`
        );
        if (!revealElement) return;

        num++;
        const testemailElements = div.querySelectorAll(
          `div.contact-infotext-wrapper.css-5bqeqx.flex.h-8.items-center`
        );
        if (testemailElements.length === 0) {
          return;
        }

        revealElement.click();
        return num;
      });
    },
    num,
    lastName
  );
  await sleep(5000);
  let nnumm = -2;
  const divs = await page.$$eval(
    "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden > div",
    (divs, nnumm, lastName) => {
      return divs.map((div) => {
        if (nnumm === 4) {
          return;
        }
        const innerDivs = Array.from(div.querySelectorAll("div"));
        const nameElement = innerDivs[0].querySelector(
          "span.inline-block.text-base.px-2.text-gray-900.font-semibold.align-middle.truncate.cursor-pointer.hover\\:underline"
        );
        const name = nameElement ? nameElement.textContent.trim() : null;
        if (CheckIndian(name)) return;
        if (lastName != "") {
          if (name != lastName && nnumm === -2) {
            return;
          }
          if (name === lastName && nnumm === -2) {
            nnumm = -1;
            return;
          }
        }
        if (lastName == "" && nnumm == -2) nnumm++;
        const emailElements = div.querySelectorAll(
          `div.contact-infotext-wrapper.css-5bqeqx.flex.h-8.items-center`
        );
        if (emailElements.length === 0) {
          return;
        }
        nnumm++;
        const emails = Array.from(emailElements).map(
          (emailDiv) => emailDiv.textContent.trim().split("\n")[0]
        );
        let dt_email = "";
        if (emails.length === 0) {
          dt_email = emails[0];
        } else {
          emails.map((email) => {
            if (dt_email) {
              return;
            }
            if (email.includes("gmail.com")) {
              dt_email = email;
            }
          });
          if (dt_email === "") {
            dt_email = emails[0];
          }
        }
        const return_value = `${name}, ${dt_email}\n`;
        return return_value;
      });
    },
    nnumm,
    lastName
  );
  const filter_divs = divs.filter((div) => {
    if (div) return div;
  });
  filter_divs.map((div) => {
    fs.appendFileSync("email.txt", div, "utf8");
  });
  let nnum = filter_divs.length;
  if (nnum < 5) {
    const page_no = link.split("page=")[1].split("&")[0];
    const newPageNumber = parseInt(page_no) + 1;
    if (newPageNumber >= 100) {
      console.log("Overflow to 100 pages");
      return;
    }
    url = link.replace(`page=${page_no}`, `page=${newPageNumber}`);
    fs.writeFileSync("link.txt", url, "utf8");

    await page.goto(url);
    await page.waitForSelector(
      "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden"
    );

    const nums = await page.$$eval(
      "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden > div",
      (divs, num, lastName) => {
        return divs.map(async (div) => {
          if (num === 4) {
            return;
          }
          const innerDivs = Array.from(div.querySelectorAll("div"));
          const nameElement = innerDivs[0].querySelector(
            "span.inline-block.text-base.px-2.text-gray-900.font-semibold.align-middle.truncate.cursor-pointer.hover\\:underline"
          );
          const name = nameElement ? nameElement.textContent.trim() : null;
          if (CheckIndian(name)) return;

          if (lastName != "") {
            if (name != lastName && num === -2) {
              return;
            }
            if (name === lastName && num === -2) {
              num = -1;
              return;
            }
          }
          if (lastName == "" && num == -2) num++;
          let revealElement = div.querySelector(
            `button.reveal-btn[aria-label="reveal"]`
          );
          if (!revealElement) return;
          num++;
          const testemailElements = div.querySelectorAll(
            `div.contact-infotext-wrapper.css-5bqeqx.flex.h-8.items-center`
          );
          if (testemailElements.length === 0) {
            return;
          }
          revealElement.click();
          return num;
        });
      },
      nnum,
      lastName
    );
    await sleep(5000);
    let nnumm = nnum;
    const divss = await page.$$eval(
      "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden > div",
      (divs, nnumm, lastName) => {
        return divs.map((div) => {
          if (nnumm === 4) {
            return;
          }
          const innerDivs = Array.from(div.querySelectorAll("div"));
          const nameElement = innerDivs[0].querySelector(
            "span.inline-block.text-base.px-2.text-gray-900.font-semibold.align-middle.truncate.cursor-pointer.hover\\:underline"
          );
          const name = nameElement ? nameElement.textContent.trim() : null;
          if (CheckIndian(name)) return;

          if (lastName != "") {
            if (name != lastName && nnumm === -2) {
              return;
            }
            if (name === lastName && nnumm === -2) {
              nnumm = -1;
              return;
            }
          }
          if (lastName == "" && nnumm == -2) nnumm++;
          const emailElements = div.querySelectorAll(
            `div.contact-infotext-wrapper.css-5bqeqx.flex.h-8.items-center`
          );
          if (emailElements.length === 0) {
            return;
          }
          nnumm++;
          const emails = Array.from(emailElements).map(
            (emailDiv) => emailDiv.textContent.trim().split("\n")[0]
          );
          let dt_email = "";
          if (emails.length === 0) {
            dt_email = emails[0];
          } else {
            emails.map((email) => {
              if (dt_email) {
                return;
              }
              if (email.includes("gmail.com")) {
                dt_email = email;
              }
            });
            if (dt_email === "") {
              dt_email = emails[0];
            }
          }
          const return_value = `${name}, ${dt_email}\n`;
          return return_value;
        });
      },
      nnumm,
      lastName
    );
    const filter_divss = divss.filter((div) => {
      if (div) return div;
    });
    filter_divss.map((div) => {
      fs.appendFileSync("email.txt", div, "utf8");
    });
  }

  console.log("Successfully scraped!");
  await browser.close();
}
(async () => {
  setInterval(async () => {
    for (var email of emailAddress) {
      let now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
      const day = String(now.getDate()).padStart(2, "0");
      const return_date = `${year}:${month}:${day}`;
      console.log(`------------------  ${return_date}  ----------------`);
      console.log(`Email: ${email}`);
      await Run(email);
    }
  }, 24 * 3600 * 1000);
  for (var email of emailAddress) {
    let now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
    const day = String(now.getDate()).padStart(2, "0");
    const return_date = `${year}:${month}:${day}`;
    console.log(`------------------  ${return_date}  ----------------`);
    console.log(`Email: ${email}`);
    await Run(email);
  }
})();

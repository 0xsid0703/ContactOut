const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const password = "wkfurwkrkd73";
const emailAddress = [
  "dev.sgmaster01@outlook.com",
  "dev.sgmaster02@outlook.com",
  "dev.sgmaster03@outlook.com",
  "dev.sgmaster04@outlook.com",
  "dev.sgmaster05@outlook.com",
  "dev.sgmaster06@outlook.com",
  "dev.sgmaster07@outlook.com",
  "dev.sgmaster08@outlook.com",
  "dev.sgmaster09@outlook.com",
  "dev.ksgmaster10@outlook.com",
  "dev.ksgmaster11@outlook.com",
  "dev.ksgmaster12@outlook.com",
  "dev.ksgmaster13@outlook.com",
  "dev.ksgmaster14@outlook.com",
  "dev.ksgmaster15@outlook.com",
  "dev.ksgmaster16@outlook.com",
  "dev.ksgmaster17@outlook.com",
  "dev.ksgmaster18@outlook.com",
  "dev.ksgmaster19@outlook.com",
  "dev.ksgmaster20@outlook.com",
  "dev.ksgmaster21@outlook.com",
  "dev.ksgmaster22@outlook.com",
  "dev.ksgmaster23@outlook.com",
  "dev.ksgmaster24@outlook.com",//
  "dev.ksgmaster25@outlook.com",
  "dev.ksgmaster26@outlook.com",
  "dev.ksgmaster27@outlook.com",
  "dev.ksgmaster28@outlook.com",
  "dev.ksgmaster29@outlook.com",
];

function sleep(ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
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
    console.log("Overflow to 100 pages")
    return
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
      console.log("Overflow to 100 pages")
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
      const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
      const day = String(now.getDate()).padStart(2, '0');
      const return_date = `${year}:${month}:${day}`
      console.log(`------------------  ${return_date}  ----------------`);
      console.log(`Email: ${email}`);
      await Run(email);
    }
  }, 24 * 3600 * 1000)
  for (var email of emailAddress) {
    let now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const day = String(now.getDate()).padStart(2, '0');
    const return_date = `${year}:${month}:${day}`
    console.log(`------------------  ${return_date}  ----------------`);
    console.log(`Email: ${email}`);
    await Run(email);
  }
})();
/* Example in Node.js */
const axios = require('axios');
const fs = require('fs');
const nodemailer = require('nodemailer');
const path = require('path');
let service2_status = true;
let counter = 0;
let TIME_INTERVAL = 200000;
const Red = '\x1b[31m';
const Green = '\x1b[32m';
const Yellow = '\x1b[33m';
const Blue = '\x1b[34m';
const Magenta = '\x1b[35m';
const Cyan = '\x1b[36m';
const RESET = '\x1b[0m';

const color = (str, color) => {
  return color + str + RESET;
};
// const RESUME = '1. Daniel_Tanaka_CV.docx';
// const RESUME = 'Daniel Matthew.doc';
const DATE_ARRAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thi', 'Fri', 'Sat'];
const TRANSPORT_DATA = [
  {
    email: 'dev.07codes@gmail.com',
    pass: 'bxqk mdew bqxq nyun',
  },
];

const EMAIL_CONTENT = [
  `Dear,
    <br><br>
    I trust you're doing well. I recently came across your profile on Linkedin and was highly impressed by your innovative work in Blockchain & Full Stack Development.
    <br><br>
    My name is Daniel, a Senior Full Stack Developer, with a wide range of experience in web development and blockchain technologies. I'd love to explore ways I can contribute to your projects and help drive your vision forward.
    <br><br>
    If you are interested in my experience, I will send you my updated resume.
    <br><br>
    Looking forward to the possibility of working with your team.
    <br><br>
    Best regards,
    <br>
    Daniel Garcia`,
];

const TITLE = [
  "Collaboration Opportunity",
  "Looking for new opportunity",
  "Let's build together!",
  "Let's Collaborate!"
]
// let resumePath = path.join (__dirname, RESUME);
// let resumeContent = fs.readFileSync (resumePath);

//mail list

// Specify the path to your output file
let outputFilePath = path.join(__dirname, 'output.txt');
let resultPath = path.join(__dirname, 'result.txt');

function capitalizeFirstName(fullName) {
  // Function to remove emojis
  function removeEmojis(text) {
    return text
      .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
      .replace(/[^a-zA-Z\s]/g, '');
  }
  // Remove emojis from the full name
  let cleanFullName = removeEmojis(fullName);

  // Split the cleaned full name into an array of words
  let nameParts = cleanFullName.trim().split(/\s+/);

  // Get the first name
  let firstName = nameParts[0];

  // Capitalize the first character of the first name
  let capitalizedFirstName =
    firstName.charAt(0).toUpperCase() + firstName.slice(1);

  return capitalizedFirstName;
}

// Read the output file content
async function getEmailList(callback) {
  fs.readFile(outputFilePath, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading the output file:', err);
      return;
    }

    // Split the content by newlines to get individual entries
    let entries = data.trim().split('\n');

    // Extract first name and email address
    let extractedData = entries.map(entry => {
      let [name, email] = entry.split(',');
      let firstName = capitalizeFirstName(name);
      email = email.trim();
      return { firstName, email };
    });
    callback(null, extractedData);
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isValidEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase());
}

async function sendEmail(address, name, trans, from_address) {
  if (isValidEmail(address)) {
    const randomIndex = Math.floor(Math.random() * EMAIL_CONTENT.length);
    const randomTitleIndex = Math.floor(Math.random() * TITLE.length);
    const emailDraft = EMAIL_CONTENT[randomIndex];
    emailContent = emailDraft.replace('Dear', `Dear ${name}`);
    await trans.sendMail(
      {
        from: `"Daniel García" <${from_address}>`, // sender address
        to: `${address}`, // list of receivers
        subject: TITLE[randomTitleIndex], // Subject line
        text: address, // plain text body
        html: emailContent, // html body
        // attachments: [
        //   {
        //     filename: RESUME,
        //     content: resumeContent,
        //   },
        // ],
      },
      (error, info) => {
        let flag = 1;
        if (error) {
          flag = 0;
          console.log(`Error: `, error);
        }
        let textToWrite = `${name}, ${address}, ${flag}\n`;

        // Write the text to the file asynchronously
        fs.appendFile(resultPath, textToWrite, 'utf8', err => {
          if (err) {
            console.error('Error writing to the output file:', err);
            return;
          }
          console.log(
            `${color('Message sent', Red)}: ${color('from', Yellow)} ${color(from_address, Blue)} ${color('to', Yellow)} ${color(address, Magenta)} ${flag}`
          );
          service2_status = true;
        });
      }
    );
  }
}
const intervalId2 = setInterval(() => {
  counter++;
  let remain_secs = TIME_INTERVAL / 1000 - counter;
  if (service2_status) {
    process.stdout.write(
      `\r${color('Next round is', Yellow)} ${color(remain_secs, Blue)} ${color('secs remained .....', Yellow)}`
    );
  }
}, 1000);
async function server() {
  getEmailList((err, emailList) => {
    if (err) {
      console.log({ err });
    } else {
      let index = 0;
      const intervalId = setInterval(() => {
        service2_status = false;
        counter = 0;
        let now = new Date();
        const dayOfWeek = now.getDay();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const return_date = `${year}:${month}:${day} (${DATE_ARRAY[dayOfWeek]}) ${hours}:${minutes}:${seconds}`;
        console.log(
          `\r------------------------------ ${color(return_date, Cyan)} ------------------------------`
        );
        const today = new Date();
        if (today.getDay() === 0 || today.getDay() === 6) {
          console.log("Can't send msg to client at the weekend!")
        }
        else if (hours >= 5 && hours < 13) {
          console.log(index, emailList[index]);
          if (index < emailList.length) {
            const trans_email =
              TRANSPORT_DATA[index % TRANSPORT_DATA.length].email;
            const trans_pass =
              TRANSPORT_DATA[index % TRANSPORT_DATA.length].pass;
            const transporter = nodemailer.createTransport({
              host: 'smtp.gmail.com',
              port: 587,
              secure: false, // Use `true` for port 465, `false` for all other ports
              auth: {
                user: trans_email,
                pass: trans_pass,
              },
            });
            client_email = emailList[index].email;
            client_name = emailList[index].firstName;
            sendEmail(client_email, client_name, transporter, trans_email);
            index++;
          } else {
            clearInterval(intervalId); // Clear the interval when all entries are printed
          }
        } else {
          console.log('Wating for next round');
        }
      }, TIME_INTERVAL);
    }
  });
}
server();

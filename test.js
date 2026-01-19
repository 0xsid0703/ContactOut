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
const names = [
  "Gagandeep Singh",
  "Alexis Tanaka",
  "Daniel Kumar",
  "Alan Khan",
  "kumar Batra",
  "Tom Bill",
];

function CheckIndian(name) {
  for (indian of INDIAN_NAMES) {
    if (name.toLowerCase().includes(indian.toLowerCase())) return true;
  }
  return false;
}

for (pattern of names) {
  console.log(`${pattern} : ${CheckIndian(pattern)}`);
}

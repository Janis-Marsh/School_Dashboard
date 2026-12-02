// dataService.js
// Pretends to fetch data: waits delayMs, then resolves with data
// or rejects, based on failChance (0 = never fails, 1 = always fails).
function simulate(data, delayMs, failChance = 0) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < failChance) {
        reject(new Error("Service unavailable"));
      } else {
        resolve(data);
      }
    }, delayMs);
  });
}

const chance = (name) => Number(process.env[name] || 0);

async function getAnnouncements() {
  return simulate(["Club fair Friday", "No school Monday"], 800, chance("ANNOUNCEMENTS_FAIL"));
}

async function getLunchMenu() {
  return simulate(["Monday: Hamburgers", "Tuesday: Pizza", "Wednesday: Chicken Nuggets"], 1200, chance("LUNCH_FAIL"));
}

async function getBellSchedule() {
  return simulate(["Period 1: 8:00-8:55", "Period 2: 9:00-9:55", "Period 3: 10:00-10:55"], 1500, chance("BELL_FAIL"));
}

module.exports = { getAnnouncements, getLunchMenu, getBellSchedule };
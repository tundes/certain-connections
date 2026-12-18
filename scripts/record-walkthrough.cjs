/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const SPEED = 0.75;
const TEST_MODE = process.argv.includes("--test");
const OUT_DIR = path.join(__dirname, "recordings");
const DEBUG_DIR = path.join(OUT_DIR, "debug");
fs.mkdirSync(DEBUG_DIR, { recursive: true });

function loadEnv(file) {
  if (!fs.existsSync(file)) return {};
  const env = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index > 0) env[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }
  return env;
}

const env = { ...loadEnv(path.join(__dirname, "..", ".env")), ...loadEnv(path.join(__dirname, "..", ".env.local")) };

const credentials = {
  member: { email: env.DEMO_MEMBER_EMAIL, password: env.DEMO_MEMBER_PASSWORD },
  local: { email: env.DEMO_LOCAL_ADMIN_EMAIL, password: env.DEMO_LOCAL_ADMIN_PASSWORD },
  regional: { email: env.DEMO_REGIONAL_ADMIN_EMAIL, password: env.DEMO_REGIONAL_ADMIN_PASSWORD },
  national: { email: env.DEMO_NATIONAL_ADMIN_EMAIL, password: env.DEMO_NATIONAL_ADMIN_PASSWORD },
};
const newMemberPassword = env.DEMO_NEW_MEMBER_PASSWORD;

for (const [name, value] of Object.entries({ DEMO_MEMBER_EMAIL: credentials.member.email, DEMO_MEMBER_PASSWORD: credentials.member.password, DEMO_LOCAL_ADMIN_EMAIL: credentials.local.email, DEMO_LOCAL_ADMIN_PASSWORD: credentials.local.password, DEMO_REGIONAL_ADMIN_EMAIL: credentials.regional.email, DEMO_REGIONAL_ADMIN_PASSWORD: credentials.regional.password, DEMO_NATIONAL_ADMIN_EMAIL: credentials.national.email, DEMO_NATIONAL_ADMIN_PASSWORD: credentials.national.password, DEMO_NEW_MEMBER_PASSWORD: newMemberPassword })) {
  if (!value) throw new Error(`Missing ${name} in .env or .env.local`);
}

const startTime = Date.now();
function log(message) {
  console.log(`[${((Date.now() - startTime) / 1000).toFixed(1)}s] ${message}`);
}
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(80, Math.round(ms * SPEED))));

function overlays() {
  const style = document.createElement("style");
  style.textContent = `
    html, body, * { scroll-behavior: auto !important; }
    nextjs-portal { display: none !important; }
    ::-webkit-scrollbar { display: none !important; }
    #__finger { position: fixed; width: 26px; height: 26px; margin: -13px 0 0 -13px;
      border-radius: 50%; background: rgba(49,90,142,.22); border: 2px solid rgba(49,90,142,.72);
      pointer-events: none; z-index: 2147483647; left: -50px; top: -50px;
      transition: transform .12s ease; }
    #__finger.down { transform: scale(.72); background: rgba(49,90,142,.42); }
  `;
  const install = () => {
    document.head.appendChild(style);
    const finger = document.createElement("div");
    finger.id = "__finger";
    document.body.appendChild(finger);
    window.addEventListener("mousemove", (event) => {
      finger.style.left = `${event.clientX}px`;
      finger.style.top = `${event.clientY}px`;
    }, true);
    window.addEventListener("mousedown", () => finger.classList.add("down"), true);
    window.addEventListener("mouseup", () => finger.classList.remove("down"), true);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
}

async function titleCard(page, text, duration = 900) {
  await page.evaluate(({ text, duration }) => {
    const card = document.createElement("div");
    card.id = "__title-card";
    card.textContent = text;
    card.style.cssText = "position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:#102a4c;color:white;font:700 30px Poppins,sans-serif;text-align:center";
    document.body.appendChild(card);
    setTimeout(() => card.remove(), duration);
  }, { text, duration });
  await pause(duration + 120);
}

async function fingerTo(page, locator) {
  await locator.waitFor({ state: "visible", timeout: 8000 });
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element has no bounding box");
  const targetX = box.x + box.width / 2;
  const targetY = box.y + box.height / 2;
  const current = await page.evaluate(() => {
    const finger = document.querySelector("#__finger");
    const rect = finger?.getBoundingClientRect();
    return rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : { x: 195, y: 422 };
  });
  const steps = 16;
  for (let index = 1; index <= steps; index += 1) {
    const eased = 1 - Math.pow(1 - index / steps, 3);
    await page.mouse.move(current.x + (targetX - current.x) * eased, current.y + (targetY - current.y) * eased);
    await pause(10);
  }
  await page.evaluate(({ x, y }) => {
    const finger = document.querySelector("#__finger");
    if (finger) {
      finger.style.left = `${x}px`;
      finger.style.top = `${y}px`;
      finger.classList.add("down");
    }
  }, { x: targetX, y: targetY });
  await pause(80);
}

async function click(page, locator, label) {
  await fingerTo(page, locator);
  await page.mouse.down();
  await pause(50);
  await page.mouse.up();
  await pause(180);
  log(`  Clicked ${label}`);
}

async function oneEasedScroll(page) {
  await page.evaluate(async () => {
    const duration = 900;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 80) return;
    const start = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        const raw = Math.min(1, (now - start) / duration);
        const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        window.scrollTo(0, max * eased);
        if (raw < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    await new Promise((resolve) => setTimeout(resolve, 180));
    const returnStart = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        const raw = Math.min(1, (now - returnStart) / duration);
        window.scrollTo(0, max * (1 - raw));
        if (raw < 1) requestAnimationFrame(step);
        else {
          window.scrollTo(0, 0);
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  });
  await pause(160);
}

async function showPage(page, label, heading) {
  log(`  ${label}`);
  await page.locator("main").waitFor({ state: "visible", timeout: 8000 });
  if (heading) await page.getByRole("heading", { name: heading, exact: false }).first().waitFor({ state: "visible", timeout: 8000 });
  await oneEasedScroll(page);
  await pause(220);
}

async function signOut(page) {
  if (await page.getByTestId("mobile-sign-out").isVisible().catch(() => false)) {
    await click(page, page.getByTestId("mobile-sign-out"), "Sign out");
  } else if (await page.getByTestId("pending-sign-out").isVisible().catch(() => false)) {
    await click(page, page.getByTestId("pending-sign-out"), "Sign out");
  } else if (await page.getByTestId("nav-settings").isVisible().catch(() => false)) {
    await click(page, page.getByTestId("nav-settings"), "Settings");
    await page.getByRole("heading", { name: "Settings", exact: true }).waitFor({ state: "visible", timeout: 8000 });
    await click(page, page.getByTestId("settings-sign-out"), "Sign out");
  }
  await page.getByTestId("login-submit").waitFor({ state: "visible", timeout: 8000 });
  log("  Signed out");
}

async function signInDemo(page, role, account) {
  await page.goto(`${BASE_URL}/login`);
  await page.getByTestId("login-submit").waitFor({ state: "visible", timeout: 8000 });
  if (await page.getByTestId("login-mode-demo").isVisible().catch(() => false)) {
    await click(page, page.getByTestId("login-mode-demo"), "Demo sign-in");
  }
  if (role === "Member") {
    await click(page, page.getByTestId("login-role-member"), "Member role");
  } else {
    await click(page, page.getByTestId("login-role-admin"), "Admin role");
    await page.getByTestId("admin-role-select").selectOption({ label: role });
  }
  await page.getByTestId("login-email").fill(account.email);
  await page.getByTestId("login-password").fill(account.password);
  await click(page, page.getByTestId("login-submit"), "Sign in");
  await page.locator("main").waitFor({ state: "visible", timeout: 8000 });
  log(`  Signed in: ${role}`);
}

async function createMember(page) {
  await page.goto(`${BASE_URL}/register`);
  await page.getByTestId("register-first-name").waitFor({ state: "visible", timeout: 8000 });
  const email = `demo.member.${Date.now()}@example.org`;
  await page.getByTestId("register-first-name").fill("Demo");
  await page.getByTestId("register-last-name").fill("Member");
  await page.getByTestId("register-date-of-birth").fill("1990-01-15");
  await click(page, page.getByTestId("register-continue"), "Continue to contact");

  await page.getByTestId("register-email").fill(email);
  await page.getByTestId("register-phone").fill("07700900123");
  await page.getByTestId("register-password").fill(newMemberPassword);
  await page.getByTestId("register-confirm-password").fill(newMemberPassword);
  await click(page, page.getByTestId("register-continue"), "Continue to location");

  await page.getByTestId("register-city").fill("London");
  await page.getByTestId("register-postcode").fill("SE15 5RS");
  await page.getByTestId("register-country").selectOption({ label: "England" });
  await click(page, page.getByTestId("register-continue"), "Continue to church");

  await page.getByTestId("register-region").selectOption("REG-BOROUGH");
  await page.getByTestId("register-church").selectOption("CH-BOROUGH-01");
  await click(page, page.getByTestId("register-continue"), "Continue to review");

  await page.getByTestId("register-consent").check();
  await click(page, page.getByTestId("register-submit"), "Submit registration");
  await page.getByText("Registration submitted", { exact: true }).waitFor({ state: "visible", timeout: 8000 });
  log(`  Account submitted: ${email}`);
}

async function memberTour(page) {
  log("Member tour");
  await titleCard(page, "Member experience");
  await signInDemo(page, "Member", credentials.member);

  const tabs = [
    ["nav-home", "Home", null],
    ["nav-my-profile", "My Profile", "Grace Adeyemi"],
    ["nav-churches", "Churches", "Church directory"],
    ["nav-settings", "Settings", "Settings"],
  ];
  for (const [testId, label, heading] of tabs) {
    await click(page, page.getByTestId(testId), label);
    await showPage(page, label, heading);
  }
  await signOut(page);
}

async function adminTour(page, role, account, fullTour) {
  log(`${role} tour`);
  await titleCard(page, role);
  await signInDemo(page, role, account);

  const tabs = [
    ["nav-dashboard", "Dashboard", null],
    ["nav-members", "Members", "Member directory"],
    ["nav-churches", "Churches", "Church directory"],
    ["nav-settings", "Settings", "Settings"],
  ];
  for (const [testId, label, heading] of tabs) {
    await click(page, page.getByTestId(testId), label);
    await showPage(page, label, heading);
  }

  await click(page, page.getByTestId("nav-more"), "More");
  await page.getByTestId("more-close").waitFor({ state: "visible", timeout: 8000 });
  await showPage(page, "More menu");

  if (fullTour) {
    for (const [testId, label, heading] of [
      ["more-reports", "Reports", "Analytics & reporting"],
      ["more-events", "Events", "Events"],
      ["more-newcomers", "Newcomers", "Newcomers"],
      ["more-follow-ups", "Follow-ups", "Follow-ups"],
      ["more-outreach", "Outreach", "Outreach"],
      ["more-transfers", "Transfers", "Church transfers"],
    ]) {
      await click(page, page.getByTestId(testId), label);
      await showPage(page, label, heading);
      await click(page, page.getByTestId("nav-more"), "More");
      await page.getByTestId("more-close").waitFor({ state: "visible", timeout: 8000 });
    }
  } else {
    await click(page, page.getByTestId("more-transfers"), "Transfers");
    await showPage(page, "Transfers", "Church transfers");
  }

  await signOut(page);
}

(async () => {
  const browser = await chromium.launch({ headless: TEST_MODE ? false : true, args: [] });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    ...(TEST_MODE ? {} : { recordVideo: { dir: OUT_DIR, size: { width: 390, height: 844 } } }),
  });
  await context.addInitScript(overlays);
  const page = await context.newPage();
  const video = page.video();
  try {
    await page.goto(`${BASE_URL}/login`);
    await page.getByTestId("login-submit").waitFor({ state: "visible", timeout: 8000 });
    await memberTour(page);
    await adminTour(page, "Local Church Administrator", credentials.local, true);
    await adminTour(page, "Regional Administrator", credentials.regional, false);
    await adminTour(page, "National Administrator", credentials.national, false);
    await titleCard(page, "Certain Connections", 1400);
  } catch (error) {
    const screenshot = path.join(DEBUG_DIR, `failure-${Date.now()}.png`);
    await page.screenshot({ path: screenshot, fullPage: true });
    console.error(`FAILED: ${error.stack || error.message}`);
    console.error(`Screenshot: ${screenshot}`);
    process.exitCode = 1;
  } finally {
    await context.close();
    if (!TEST_MODE && video) {
      await video.saveAs(path.join(OUT_DIR, "full-walkthrough.webm"));
      log("Saved: recordings/full-walkthrough.webm");
    }
    await browser.close();
  }
})();

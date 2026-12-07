const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const puppeteer = require("puppeteer")

function findSystemChrome() {
  const envPath =
    process.env.PUPPETEER_EXECUTABLE_PATH || process.env.CHROME_PATH
  if (envPath && fs.existsSync(envPath)) return envPath

  const candidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ]
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate
  }

  const devinChromeRoot = "/opt/.devin/chrome/chrome"
  if (fs.existsSync(devinChromeRoot)) {
    for (const entry of fs.readdirSync(devinChromeRoot)) {
      const bin = path.join(devinChromeRoot, entry, "chrome-linux64", "chrome")
      if (fs.existsSync(bin)) return bin
    }
  }

  throw new Error(
    "No installed Chrome/Chromium binary found; set PUPPETEER_EXECUTABLE_PATH",
  )
}

function renderMarkdownHeading(markdown) {
  const htmlLines = markdown.split(/\r?\n/).map((line) => {
    const h1 = line.match(/^#\s+(.+)$/)
    if (h1) return `<h1>${h1[1]}</h1>`
    return `<p>${line}</p>`
  })
  return `<!doctype html><html><body>${htmlLines.join("\n")}</body></html>`
}

test("README.md renders an <h1> heading in headless Chrome", async () => {
  const readmePath = path.join(__dirname, "..", "README.md")
  const markdown = fs.readFileSync(readmePath, "utf8")
  const html = renderMarkdownHeading(markdown)

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: findSystemChrome(),
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-domain-reliability",
      "--disable-client-side-phishing-detection",
      "--disable-default-apps",
      "--disable-extensions",
      "--disable-sync",
      "--metrics-recording-only",
      "--no-first-run",
      "--safebrowsing-disable-auto-update",
      "--disable-features=OptimizationHints,MediaRouter,DialMediaRouteProvider,CertificateTransparencyComponentUpdater,AutofillServerCommunication,Translate,HttpsUpgrades,InterestFeedContentSuggestions",
      "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost",
    ],
  })
  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: "domcontentloaded" })
    const heading = await page.$eval("h1", (el) => el.textContent.trim())
    assert.equal(heading, "ghaw-garnet-reference")
  } finally {
    await browser.close()
  }
})

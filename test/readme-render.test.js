const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const puppeteer = require("puppeteer")

function findSystemChrome() {
    const envPath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH
    if (envPath && fs.existsSync(envPath)) {
        return envPath
    }

    const candidates = [
        "/usr/bin/google-chrome-stable",
        "/usr/bin/google-chrome",
        "/opt/google/chrome/chrome",
        "/usr/bin/chromium-browser",
        "/usr/bin/chromium",
    ]

    const devinChromeDir = "/opt/.devin/chrome/chrome"
    if (fs.existsSync(devinChromeDir)) {
        const versions = fs.readdirSync(devinChromeDir).sort()
        for (const ver of versions.reverse()) {
            candidates.push(path.join(devinChromeDir, ver, "chrome-linux64", "chrome"))
        }
    }

    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate
        }
    }
    throw new Error("No system Chrome binary found; set CHROME_PATH or PUPPETEER_EXECUTABLE_PATH")
}

test("renders README.md in headless Chrome", async () => {
    const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8")
    const escaped = readme
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")

    const browser = await puppeteer.launch({
        headless: true,
        executablePath: findSystemChrome(),
        args: [
            "--disable-background-networking",
            "--disable-component-update",
            "--disable-default-apps",
            "--disable-domain-reliability",
            "--disable-sync",
            "--metrics-recording-only",
            "--no-first-run",
            "--no-default-browser-check",
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
        ],
    })
    try {
        const page = await browser.newPage()
        await page.setContent(`<main><pre id="readme">${escaped}</pre></main>`)
        const text = await page.$eval("#readme", (el) => el.textContent)
        assert.match(text, /ghaw-garnet-reference/)
    } finally {
        await browser.close()
    }
})

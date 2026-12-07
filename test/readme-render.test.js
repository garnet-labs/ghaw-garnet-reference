const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const puppeteer = require("puppeteer")

test("renders README.md in headless Chrome", async () => {
    const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8")
    const escaped = readme
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")

    const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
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

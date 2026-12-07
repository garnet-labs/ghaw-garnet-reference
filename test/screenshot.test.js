const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const puppeteer = require("puppeteer")

const SYSTEM_CHROME = "/usr/bin/google-chrome"

function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function markdownToHtml(markdown) {
    return markdown
        .split(/\n{2,}/)
        .map((block) => {
            const heading = block.match(/^(#{1,6})\s+(.*)$/)
            if (heading) {
                const level = heading[1].length
                return `<h${level}>${escapeHtml(heading[2])}</h${level}>`
            }
            return `<p>${escapeHtml(block)}</p>`
        })
        .join("\n")
}

test("README renders with an <h1> in headless Chrome", async () => {
    const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8")
    // The README is rendered from memory, so the browser needs no network:
    // send any background request to a dead proxy.
    const browser = await puppeteer.launch({
        executablePath: fs.existsSync(SYSTEM_CHROME) ? SYSTEM_CHROME : undefined,
        args: ["--disable-component-update", "--no-pings", "--proxy-server=http://127.0.0.1:9"],
    })
    try {
        const page = await browser.newPage()
        await page.setContent(`<!doctype html><html><body>${markdownToHtml(readme)}</body></html>`)
        await page.screenshot({ path: path.join(__dirname, "..", "screenshot.png") })
        assert.equal(await page.$$eval("h1", (els) => els.length), 1)
    } finally {
        await browser.close()
    }
})

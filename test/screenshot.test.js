const test = require("node:test")
const assert = require("node:assert/strict")
const { readFile } = require("node:fs/promises")
const { resolve } = require("node:path")

test("README renders with an h1 in headless Chrome", async (t) => {
    const { default: puppeteer } = await import("puppeteer")
    const readme = await readFile(resolve(__dirname, "../README.md"), "utf8")
    const html = readme.trim().split(/\r?\n\s*\r?\n/).map((block) => {
        const text = block.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        const heading = /^(#{1,6}) (.+)$/.exec(text)
        if (!heading) return `<p>${text}</p>`
        const level = heading[1].length
        return `<h${level}>${heading[2]}</h${level}>`
    }).join("\n")

    const browser = await puppeteer.launch()
    t.after(() => browser.close())
    const page = await browser.newPage()
    await page.setContent(html)
    assert.ok(await page.$("h1"))
})

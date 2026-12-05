const test = require("node:test")
const assert = require("node:assert/strict")

async function fetchJson(url) {
    const res = await fetch(url)
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`)
    }
    return res.json()
}

test("fetchJson retrieves JSON payload", async () => {
    const data = await fetchJson("https://httpbin.org/get")
    assert.equal(data.url, "https://httpbin.org/get")
})

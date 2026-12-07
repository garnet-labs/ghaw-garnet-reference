// CI runners ship Google Chrome, so `npm ci` does not download a browser.
// Elsewhere, point PUPPETEER_EXECUTABLE_PATH at a local Chrome.
module.exports = { skipDownload: true }

const fs = require("fs");
const http = require("http");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, "http://" + req.headers.host);

  // We renamed this endpoint to be more generic
  if (requestUrl.pathname === "/api/book-info") {
    await handleGoogleBookRequest(requestUrl, res);
    return;
  }

  serveStaticFile(requestUrl.pathname, res);
});

server.listen(PORT, () => {
  console.log("ReadSwap is running at http://localhost:" + PORT);
});

async function handleGoogleBookRequest(requestUrl, res) {
  const title = (requestUrl.searchParams.get("title") || "").trim();
  const author = (requestUrl.searchParams.get("author") || "").trim();

  if (!title) {
    sendJson(res, 400, { error: "Missing book title." });
    return;
  }

  try {
    // Construct a search query for Google Books
    const query = encodeURIComponent(`intitle:${title} ${author ? 'inauthor:' + author : ''}`);
    const googleUrl = `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=1`;

    const response = await fetch(googleUrl);
    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      sendJson(res, 404, { error: "No book found on Google Books." });
      return;
    }

    const volumeInfo = data.items[0].volumeInfo;

    // Send the clean data back to your frontend
    sendJson(res, 200, {
      source: "Google Books",
      title: volumeInfo.title,
      authors: volumeInfo.authors || [],
      description: volumeInfo.description || "No description available.",
      pageCount: volumeInfo.pageCount || null,
      publishedDate: volumeInfo.publishedDate || null,
      categories: volumeInfo.categories || [],
      thumbnail: volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:') || null,
      infoLink: volumeInfo.infoLink || null
    });

  } catch (error) {
    console.error("Google Books lookup failed:", error.message);
    sendJson(res, 502, { error: "Book lookup failed." });
  }
}

function serveStaticFile(urlPath, res) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const requestedPath = cleanPath === "/" ? "/index.html" : cleanPath;
  const filePath = path.normalize(path.join(ROOT, requestedPath));

  if (!filePath.startsWith(ROOT)) {
    sendText(res, 403, "Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendText(res, 404, "Not found");
      return;
    }

    const mimeType =
      MIME_TYPES[path.extname(filePath).toLowerCase()] ||
      "application/octet-stream";
    res.writeHead(200, { "content-type": mimeType });
    res.end(content);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(data));
}

function sendText(res, statusCode, text) {
  res.writeHead(statusCode, { "content-type": "text/plain; charset=utf-8" });
  res.end(text);
}
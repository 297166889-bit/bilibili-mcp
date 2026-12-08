
export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return Response.json({
        status: "ok",
        service: "Bilibili Subtitle API",
        version: "2.0.0",
        runtime: "Cloudflare Workers"
      });
    }

    return Response.json({
      error: "Not Found"
    }, { status: 404 });
  }
};

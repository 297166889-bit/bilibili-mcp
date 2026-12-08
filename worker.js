
const BASE = "https://api.bilibili.com";

function json(data, status = 200) {
  return Response.json(data, { status });
}

async function checkAPI(path, params = {}) {
  const url = new URL(BASE + path);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    return {
      ok: false,
      http_status: response.status,
      endpoint: path,
      message: response.status === 412
        ? "Bilibili security control rejected request"
        : "Upstream HTTP error"
    };
  }

  const result = await response.json();

  return {
    ok: result.code === 0,
    http_status: response.status,
    api_code: result.code,
    endpoint: path,
    message: result.message
  };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return json({
        status: "ok",
        service: "Bilibili Subtitle API",
        version: "2.0.1",
        runtime: "Cloudflare Workers",
        mode: "diagnostic"
      });
    }

if (url.pathname === "/api/check-nav") {
  try {
    const response = await fetch(
      "https://api.bilibili.com/x/web-interface/nav",
      {
        redirect: "manual",
        signal: AbortSignal.timeout(10000)
      }
    );

    if (!response.ok) {
      return json({
        ok: false,
        http_status: response.status
      }, 502);
    }

    const data = await response.json();

    return json({
      ok: Boolean(
        data.data?.wbi_img?.img_url &&
        data.data?.wbi_img?.sub_url
      ),
      http_status: response.status,
      api_code: data.code,
      is_login: data.data?.isLogin,
      wbi_available: Boolean(data.data?.wbi_img)
    });
  } catch (error) {
    return json({
      ok: false,
      error: error.message
    }, 502);
  }
}

    if (url.pathname === "/api/diagnose") {
      const bvid = url.searchParams.get("bvid");

      if (!bvid || !/^BV[a-zA-Z0-9]{10}$/.test(bvid)) {
        return json({
          error: "Invalid BV ID"
        }, 400);
      }

      try {
        const result = await checkAPI(
          "/x/web-interface/view",
          { bvid }
        );

        return json({
          bvid,
          stage: "video_metadata",
          result
        });

      } catch (error) {
        return json({
          stage: "network",
          error: String(error.message)
        }, 502);
      }
    }

    return json({
      error: "Not Found"
    }, 404);
  }
};


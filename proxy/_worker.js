// Cloudflare Pages「高级模式」代理：/proxy 目录里只放这一个文件即可。
// 用法：https://<项目>.pages.dev/?u=<encodeURIComponent(目标接口地址)>
// 作用：把手机浏览器发不出去的跨域请求（余额、价单、签到）连同 Authorization 头一起转发。
export default {
  async fetch(request) {
    const cors = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': 'GET,POST,OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const u = new URL(request.url).searchParams.get('u');
    if (!u) return new Response('bad url', { status: 400, headers: cors });

    let target;
    try { target = new URL(u); } catch (e) { return new Response('bad url', { status: 400, headers: cors }); }
    if (!/^https?:$/.test(target.protocol)) return new Response('bad url', { status: 400, headers: cors });

    const init = {
      method: request.method === 'POST' ? 'POST' : 'GET',
      headers: {
        authorization: request.headers.get('authorization') || '',
        'new-api-user': request.headers.get('new-api-user') || '',
        'content-type': request.headers.get('content-type') || 'application/json',
      },
    };
    if (init.method === 'POST') init.body = await request.text();

    const r = await fetch(target.toString(), init);
    const body = await r.text();
    return new Response(body, {
      status: r.status,
      headers: { ...cors, 'content-type': r.headers.get('content-type') || 'application/json' },
    });
  },
};

// language: JavaScript, file: cloudflare_doh/worker.js, target: Cloudflare Workers (RFC 8484 DoH)
const UPSTREAM_DOH = "https://cloudflare-dns.com/dns-query";

// Exact & suffix domains blocked at DNS level (ads, trackers, YouTube ad endpoints)
const BLOCKED_SUFFIXES = [
  "doubleclick.net",
  "googlesyndication.com",
  "googleadservices.com",
  "adservice.google.com",
  "adservice.google.com.vn",
  "ads.youtube.com",
  "youtube-nocookie.com",
  "2mdn.net",
  "app-measurement.com",
  "crashlytics.com",
  "firebase-settings.crashlytics.com",
  "pagead2.googlesyndication.com",
  "tpc.googlesyndication.com",
  "ade.googlesyndication.com",
  "fundingchoicesmessages.google.com",
  "adsense.google.com",
  "admob.com",
  "analytics.tiktok.com",
  "graph.instagram.com",
  "an.facebook.com",
  "pixel.facebook.com"
];

function isBlockedDomain(domain) {
  const d = domain.toLowerCase().replace(/\.$/, "");
  for (const suffix of BLOCKED_SUFFIXES) {
    if (d === suffix || d.endsWith("." + suffix)) return true;
  }
  return false;
}

// Parse QNAME from RFC 1035 DNS wire-format packet (starting at offset 12)
function parseQName(buf) {
  if (buf.byteLength < 17) return null;
  const view = new Uint8Array(buf);
  let pos = 12;
  const labels = [];
  while (pos < view.length) {
    const len = view[pos++];
    if (len === 0) break;
    if ((len & 0xc0) !== 0 || pos + len > view.length) return null;
    labels.push(String.fromCharCode(...view.subarray(pos, pos + len)));
    pos += len;
  }
  if (pos + 4 > view.length) return null;
  const qtype = (view[pos] << 8) | view[pos + 1];
  return { name: labels.join("."), qtype, questionEnd: pos + 4 };
}

// Build NXDOMAIN / 0.0.0.0 sinkhole DNS response preserving ID & Question
function buildBlockedResponse(reqBuf, qinfo) {
  const req = new Uint8Array(reqBuf);
  const qEnd = qinfo.questionEnd;
  // Standard DNS response: NXDOMAIN (RCODE=3) or 0.0.0.0 A-record
  const resp = new Uint8Array(qEnd);
  resp.set(req.subarray(0, qEnd), 0);
  resp[2] = 0x81; // QR=1, RD=1
  resp[3] = 0x83; // RA=1, RCODE=3 (NXDOMAIN)
  resp[6] = 0x00; resp[7] = 0x00; // ANCOUNT=0
  resp[8] = 0x00; resp[9] = 0x00; // NSCOUNT=0
  resp[10] = 0x00; resp[11] = 0x00; // ARCOUNT=0
  return resp;
}

function base64UrlToBytes(b64u) {
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b64u.length / 4) * 4, "=");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/dns-query") {
      return new Response("DoH endpoint active at /dns-query", { status: 200 });
    }

    let dnsQueryBuf;
    if (request.method === "POST") {
      dnsQueryBuf = await request.arrayBuffer();
    } else if (request.method === "GET" && url.searchParams.has("dns")) {
      dnsQueryBuf = base64UrlToBytes(url.searchParams.get("dns"));
    } else {
      return new Response("Bad Request", { status: 400 });
    }

    const qinfo = parseQName(dnsQueryBuf);
    if (qinfo && isBlockedDomain(qinfo.name)) {
      const blocked = buildBlockedResponse(dnsQueryBuf, qinfo);
      return new Response(blocked, {
        status: 200,
        headers: {
          "Content-Type": "application/dns-message",
          "Cache-Control": "max-age=300"
        }
      });
    }

    // Forward clean query to upstream 1.1.1.1 DoH
    const upstreamResp = await fetch(UPSTREAM_DOH, {
      method: "POST",
      headers: {
        "Content-Type": "application/dns-message",
        "Accept": "application/dns-message"
      },
      body: dnsQueryBuf
    });

    return new Response(upstreamResp.body, {
      status: upstreamResp.status,
      headers: { "Content-Type": "application/dns-message" }
    });
  }
};

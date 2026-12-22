import { PGlite } from "@electric-sql/pglite";
import http from "node:http";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { apply, initial, allow, sum, scoped } from "./market.mjs";
const db = new PGlite(process.env.DB_PATH || "./eco-data"),
  random = () => randomBytes(32).toString("hex");
await db.exec(
  `CREATE TABLE IF NOT EXISTS accounts(id text primary key,salt text,hash text,role text);
CREATE TABLE IF NOT EXISTS shop(id int primary key,body jsonb);
CREATE TABLE IF NOT EXISTS telemetry(idempotency_key text primary key,owner_id text references accounts(id),payload jsonb,ts timestamptz default now());
CREATE TABLE IF NOT EXISTS ledger(idempotency_key text primary key,owner_id text references accounts(id),points int,kip bigint,ts timestamptz default now());
DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='eco_reader') THEN CREATE ROLE eco_reader NOLOGIN; END IF; END $$;
REVOKE ALL ON accounts,shop,telemetry,ledger FROM PUBLIC,eco_reader;
GRANT SELECT ON telemetry,ledger TO eco_reader;` +
    ["telemetry", "ledger"]
      .map(
        (n) => `ALTER TABLE ${n} ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS only_owner ON ${n};
CREATE POLICY only_owner ON ${n} FOR SELECT TO eco_reader USING(owner_id=current_setting('eco.uid',true));`,
      )
      .join(""),
);
await db.query("insert into shop values(1,$1) on conflict do nothing", [
  JSON.stringify(initial()),
]);
if (process.argv[2] === "create") {
  let [, , , id, role] = process.argv,
    pass = process.env.NEW_PASSWORD,
    salt = random();
  allow(
    /^\S+@\S+\.\S+$/.test(id) &&
      ["admin", "vendor", "user"].includes(role) &&
      pass?.length >= 12,
    "Email, role and NEW_PASSWORD (12+ chars) required",
  );
  await db.query("insert into accounts values($1,$2,$3,$4)", [
    id.toLowerCase(),
    salt,
    scryptSync(pass, salt, 64).toString("hex"),
    role,
  ]);
  await db.close();
  process.exit(0);
}
const sessions = new Map(),
  limits = new Map(),
  port = Number(process.env.PORT || 8787),
  origin = process.env.ORIGIN || "http://localhost:" + port;
function limit(id, max) {
  let x = limits.get(id);
  if (!x || Date.now() > x.until) x = { n: 0, until: Date.now() + 60000 };
  limits.set(id, x);
  allow(++x.n <= max, "Rate limit");
}
setInterval(() => {
  for (let m of [limits, sessions])
    for (let [k, v] of m) if (v.until < Date.now()) m.delete(k);
}, 60000).unref();
async function credit(tx, id) {
  await tx.exec("SET LOCAL ROLE eco_reader");
  await tx.query("select set_config('eco.uid',$1,true)", [id]);
  let r = await tx.query(
    "select coalesce(sum(points),0)::int balance from ledger",
  );
  await tx.exec("RESET ROLE");
  return r.rows[0].balance;
}
http
  .createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    if (req.url === "/" && req.method === "GET") {
      res.setHeader("Content-Type", "text/html;charset=utf-8");
      return res.end(
        readFileSync("index.html", "utf8").replace(
          "window.ECO_SERVER=false",
          "window.ECO_SERVER=true",
        ),
      );
    }
    res.setHeader("Content-Type", "application/json");
    try {
      allow(
        req.method === "POST" &&
          req.headers["content-type"] === "application/json",
      );
      let raw = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        raw += part;
        allow(raw.length <= 155000);
      }
      let a = JSON.parse(raw),
        path = req.url;
      if (path === "/telemetry") {
        let secret = process.env.DEVICE_KEY;
        allow(
          secret?.length >= 32 &&
            req.headers.authorization === "Bearer " + secret &&
            a.kiosk_id === process.env.KIOSK_ID &&
            /^LA-[1-8]$/.test(a.kiosk_id),
          "Forbidden",
        );
        allow(
          typeof a.idempotency_key === "string" &&
            /^[\w-]{12,80}$/.test(a.idempotency_key) &&
            ["PET", "PET_COLOR", "HDPE", "AL", "PACK"].includes(a.material) &&
            typeof a.weight_kg === "number" &&
            a.weight_kg >= 0.005 &&
            a.weight_kg <= 0.2 &&
            Number.isInteger(a.fill_pct) &&
            a.fill_pct >= 0 &&
            a.fill_pct <= 100 &&
            typeof a.owner_id === "string",
        );
        await db.transaction(async (tx) => {
          let r = await tx.query(
            "insert into telemetry values($1,$2,$3) on conflict do nothing returning owner_id",
            [a.idempotency_key, a.owner_id, raw],
          );
          if (r.rows.length)
            await tx.query("insert into ledger values($1,$2,5,0)", [
              "rvm:" + a.idempotency_key,
              a.owner_id,
            ]);
          else
            allow(
              (
                await tx.query(
                  "select payload=$2::jsonb same from telemetry where idempotency_key=$1",
                  [a.idempotency_key, raw],
                )
              ).rows[0]?.same,
              "Event conflict",
            );
        });
        return res.end('{"ok":true}');
      }
      allow(req.headers.origin === origin, "Origin denied");
      let token = req.headers.cookie?.match(/(?:^|; )eco=([a-f0-9]+)/)?.[1];
      if (path === "/login") {
        limit(req.socket.remoteAddress, 10);
        allow(typeof a.password === "string" && a.password.length <= 256);
        const user = (
          await db.query("select * from accounts where id=$1", [
            a.email.toLowerCase(),
          ])
        ).rows[0];
        let test = scryptSync(a.password, user?.salt || "unknown", 64);
        allow(
          user && timingSafeEqual(test, Buffer.from(user.hash, "hex")),
          "Invalid login",
        );
        sessions.delete(token);
        token = random();
        sessions.set(token, {
          id: user.id,
          role: user.role,
          until: Date.now() + 3600000,
        });
        res.setHeader(
          "Set-Cookie",
          "eco=" +
            token +
            "; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600" +
            (origin.startsWith("https:") ? "; Secure" : ""),
        );
      }
      if (path === "/logout") {
        sessions.delete(token);
        return res.end("{}");
      }
      const u = sessions.get(token);
      allow(u && u.until > Date.now(), "Login required");
      limit(u.id, 90);
      let data = await db.transaction(async (tx) => {
        let m = (await tx.query("select body from shop where id=1 for update"))
          .rows[0].body;
        let points = await credit(tx, u.id);
        if (path === "/action") {
          if (a.type === "join") limit("join:" + u.id, 3);
          const next = apply(m, u, a, points);
          if (a.type === "buy" && next.orders.length > m.orders.length) {
            let o = next.orders[0],
              delta = o.method === 2 ? -o.points : 0;
            await tx.query("insert into ledger values($1,$2,$3,$4)", [
              "order:" + a.key,
              u.id,
              delta,
              delta ? 0 : -o.total,
            ]);
            points += delta;
          }
          m = next;
          await tx.query("update shop set body=$1 where id=1", [
            JSON.stringify(m),
          ]);
        } else allow(["/login", "/state"].includes(path));
        return {
          market: scoped(m, u),
          user: { id: u.id, role: u.role },
          points,
        };
      });
      res.end(JSON.stringify(data));
    } catch (e) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          error:
            /^(Forbidden|Invalid login|Login required|Rate limit|Origin denied|One request|Stock unavailable|Insufficient points|Quality review|5 pending|Event conflict)/.test(
              e.message,
            )
              ? e.message
              : "Request denied",
        }),
      );
    }
  })
  .listen(port, "127.0.0.1", () => console.log(origin));

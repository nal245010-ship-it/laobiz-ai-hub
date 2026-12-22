import {RealMap} from "./RealMap"
import {Journey,Guide,Tile} from "./Journey"
import useShop from "./Shop";
import React, { useState as use, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { QRCodeSVG } from "qrcode.react";
import {
  Recycle,
  House,
  MapPin,
  ScanLine,
  Gift,
  UserRound,
  Moon,
  Sun,
  Info,
  X,
  Wallet,
  Calculator,
  MessageCircle,
  Ticket,
  ArrowRight,
  Leaf,
  Star,
  Globe,
  BottleWine,
  Package,
  CupSoda,
  Navigation,
  Check,
  TriangleAlert,
  Printer,
  Hotel,
  Coffee,
  ShoppingBag,
  Utensils,
  Mountain,
  RefreshCw,
  Coins,
  History,
  ChevronRight,
  Flag,
} from "lucide-react";
import Art from "./art";
const key = window.ECO_SERVER ? "ecoReturn.server.demo" : "ecoReturn.la.v1",
  uid = () => crypto.randomUUID?.() || Date.now() + "-" + Math.random(),
  now = () => Date.now(),
  num = (x) =>
    Number(x.toFixed(4)).toLocaleString("en-US", { maximumFractionDigits: 4 }),
  sum = (a, f) => a.reduce((n, t) => n + f(t), 0),
  date = (x) => new Date(x).toLocaleString("en-GB");
const start = [35, 85, 100, 45, 20, 55, 65, 25],
  prices = [5000, 3000, 4000, 8000, 1000],
  cost = [100, 250, 500, 1000, 2000, 3000];
const fresh = () => ({
  lang: 0,
  dark: false,
  k: 0,
  fill: start,
  maint: true,
  off: false,
  error: false,
  log: [],
  moves: [],
  coupons: [],
  reports: [],
  requests: [],
  collections: [],
  session: null,
  queue: [],
  sent: 0,
});
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || fresh();
  } catch {
    return fresh();
  }
}
function Bar({ n, color = "#22c55e" }) {
  return (
    <div className="bar">
      <div style={{ width: Math.min(100, n) + "%", background: color }} />
    </div>
  );
}
function Btn({ i: I, children, on, cl = "", disabled = false }) {
  return (
    <button disabled={disabled} onClick={on} className={"btn " + cl}>
      {I && <I size={19} />}
      {children}
    </button>
  );
}
function Tabs({ items, v, set }) {
  return (
    <div className="tabs">
      {items.map((a, i) => (
        <Btn key={i} cl={i === v ? "active" : ""} on={() => set(i)}>
          {a}
        </Btn>
      ))}
    </div>
  );
}
function QR({ s }) {
  return (
    <QRCodeSVG
      value={s}
      size={112}
      marginSize={3}
      className="mx-auto rounded-xl"
    />
  );
}
function App() {
  let [d, set] = use(read),
    [page, P] = use(d.session ? 2 : 0),
    [tab, T] = use(0),
    [drawer, D] = use(""),
    [msg, M] = use(""),
    [busy, B] = use(false),
    [period, F] = use(0),
    [selected, S] = use(0),
    [material, A] = use(0),
    [weight, W] = use("1"),
    [faq, Q] = use(0),
    [lost, L] = use(false),
    [syncing, Y] = use(false),
    [old, O] = use(null),
    [receipt, R] = use(null);
  const change = (x) =>
      set((p) => ({ ...p, ...(typeof x === "function" ? x(p) : x) })),
    l = (a, b, c, e) => [a, b, c, e][d.lang] || b,
    go = (p, t = 0) => {
      P(p);
      T(t);
      D("");
      scrollTo(0, 0);
    };
  useEffect(() => {
    document.documentElement.className = d.dark ? "dark" : "";
    document.documentElement.lang = ["lo", "en", "th", "zh"][d.lang];
    try {
      localStorage.setItem(key, JSON.stringify(d));
    } catch {
      L(true);
    }
  }, [d]);
  useEffect(() => {
    let a = setTimeout(() => M(""), 3000);
    return () => clearTimeout(a);
  }, [msg]);
  const nav = [
      l("ໜ້າຫຼັກ", "Home", "หน้าหลัก", "首页"),
      l("ແຜນທີ່", "Map", "แผนที่", "地图"),
      l("ສະແກນ", "Scan", "สแกน", "扫码"),
      l("ລາງວັນ", "Rewards", "รางวัล", "奖励"),
      l("ບັນຊີ", "Account", "บัญชี", "账户"),
    ],
    cities = [
      l("ວຽງຈັນ", "Vientiane", "เวียงจันทน์", "万象"),
      l("ວັງວຽງ", "Vang Vieng", "วังเวียง", "万荣"),
      l("ຫຼວງພະບາງ", "Luang Prabang", "หลวงพระบาง", "琅勃拉邦"),
    ],
    city = (i) => (i === 3 ? 1 : i === 4 ? 2 : 0),
    stations = [
      l("ປະຕູໄຊ", "Patuxai", "ประตูชัย", "凯旋门"),
      l("ທາດຫຼວງ", "That Luang", "ธาตุหลวง", "塔銮"),
      l("ມຊ ດົງໂດກ", "NUOL Dongdok"),
      l("ສະຖານີລົດໄຟວັງວຽງ","Vang Vieng railway station"),
      l("ວັດຊຽງທອງ","Wat Xieng Thong"),
      l("ສວນເຈົ້າອະນຸວົງ", "Chao Anouvong Park"),
      l("ວຽງຈັນເຊັນເຕີ", "Vientiane Center"),
      l("ບິກຊີ ວຽງຈັນ", "Big C Vientiane"),
    ];
  const mats = [
      l("PET ໃສ", "Clear PET", "PET ใส", "透明 PET"),
      l("PET ສີ", "Colored PET", "PET สี", "彩色 PET"),
      "HDPE",
      l("ກະປ໋ອງ", "Aluminum can", "กระป๋อง", "铝罐"),
      l("ບັນຈຸພັນສະອາດ", "Clean packaging", "บรรจุภัณฑ์สะอาด", "干净包装"),
    ],
    items = ["350 ml", "600 ml", "1.5 L", ...mats.slice(1)],
    mat = (i) => Math.max(0, i - 2);
  const wallet = l("ກະເປົາເງິນ", "Wallet", "กระเป๋าเงิน", "钱包"),
    calc = l("ຄິດໄລ່ລາຄາ", "Calculator", "คำนวณ", "计算器"),
    notes = l("ບັນທຶກ Demo", "Demo notes", "บันทึก Demo", "演示说明"),
    demo = l("ຂໍ້ມູນຈຳລອງ", "Simulated data", "ข้อมูลจำลอง", "模拟数据"),
    cash = l("ເງິນຈຳລອງ", "Demo cash", "เงินจำลอง", "模拟现金"),
    pt = l("ຄະແນນ", "Points", "คะแนน", "积分"),
    donate = l("ບໍລິຈາກ", "Donate", "บริจาค", "捐赠"),
    coupons = l("ຄູປອງຂອງຂ້ອຍ", "My coupons", "คูปองของฉัน", "我的优惠券"),
    bottles = l("ຂວດ", "Bottles", "ขวด", "瓶"),
    scan = l("ສະແກນ QR", "Scan QR", "สแกน QR", "扫码"),
    near = l("ຊອກຫາຕູ້", "Find kiosks", "ค้นหาตู้", "附近回收机"),
    hist = l("ປະຫວັດ", "History", "ประวัติ", "记录"),
    ok = l("ສຳເລັດ", "Done", "สำเร็จ", "成功"),
    submit = l("ສົ່ງ", "Submit", "ส่ง", "提交"),
    print = l("ພິມ / PDF", "Print / PDF", "พิมพ์ / PDF", "打印 / PDF"),
    reset = l("ລ້າງຂໍ້ມູນ Demo", "Reset demo", "รีเซ็ต", "重置"),
    modes = [cash, pt, donate, l("ຖອນເງິນ", "Withdraw", "ถอนเงิน", "提现")];
  const gifts = [
    l("ກາເຟ ຫຼຸດ 5%", "Coffee · 5% off"),
    l("ຄູປອງອາຫານ", "Restaurant voucher"),
    l("ຖົງຜ້າ", "Tote bag"),
    l("ກະຕຸກນ້ຳ", "Reusable bottle"),
    l("ຫ້ອງພັກ ຫຼຸດ 10%", "Stay · 10% off"),
    l("ກິດຈະກຳ ຫຼຸດ 15%", "Activity · 15% off"),
  ];
  const { log, k, session: s, fill } = d,
    valid = log.filter((x) => x.g),
    count = (a) => a.filter((x) => x.g && x.m < 3).length,
    kg = (a) => sum(a, (x) => x.g) / 1000,
    kip = (a) => sum(a, (x) => x.v),
    pts = (a) => sum(a, (x) => x.p),
    n = count(log),
    tier = ["Beginner", "Bronze", "Silver", "Gold", "Diamond", "Eco Hero"][
      [50, 100, 200, 500, 1000].filter((v) => n >= v).length
    ],
    money = kip(log) + sum(d.moves, (x) => x.amount),
    points =
      pts(log) -
      sum(d.market?.orders || [], (x) => (x.method === 2 ? x.points : 0)) +
      0 +
      sum(d.moves, (x) => x.points) -
      sum(d.coupons, (x) => cost[x.i]),
    batch = s ? valid.filter((x) => x.sid === s.id) : [],
    available = money - kip(batch),
    spend = points - pts(batch),
    stamp = (c) => valid.some((x) => city(x.k) === c && x.m < 3),
    month = count(
      log.filter(
        (x) =>
          x.t >= new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      ),
    ),
    stop = (i) => (i === 4 && d.maint) || fill[i] >= 100;
  function status(i) {
    let v = fill[i],
      h = i === 4 && d.maint;
    return (
      <span className="pill">
        <b
          className="w-3 h-3 rounded-full"
          style={{
            background: h
              ? "#89939c"
              : v === 100
                ? "#ef4444"
                : v >= 80
                  ? "#facc15"
                  : "#22c55e",
          }}
        />
        {h
          ? l("ສ້ອມແປງ", "Maintenance")
          : v === 100
            ? l("ເຕັມ", "Full")
            : v >= 95
              ? l("ດ່ວນ", "Urgent")
              : v >= 80
                ? l("ກຽມເກັບ", "Pickup ready")
                : l("ພ້ອມໃຊ້", "Ready", "พร้อม", "可用")}{" "}
        · {v}%
      </span>
    );
  }
  const lang = (
    <select
      aria-label="Language"
      value={d.lang}
      onChange={(e) => change({ lang: +e.target.value })}
    >
      {["ລາວ", "EN", "ไทย", "中文"].map((a, i) => (
        <option key={a} value={i}>
          {a}
        </option>
      ))}
    </select>
  );
  const balance = (
    <div className="card wallet stack">
      <div className="row">
        <span className="flex items-center gap-2">
          <Wallet />
          {cash}
        </span>
        <span className="pill lime">
          <Star size={14} />
          {tier}
        </span>
      </div>
      <div className="row">
        <strong>{num(money)} ₭</strong>
        <button
          onClick={() => go(3, 3)}
          className="flex items-center gap-1 text-yellow-200 font-bold"
        >
          <Coins size={20} />
          {num(points)} {pt}
          <ChevronRight size={16} />
        </button>
      </div>
      <div>
        <div className="row">
          <small>
            {l("ເປົ້າໝາຍເດືອນນີ້", "Monthly goal", "เป้าหมายเดือนนี้", "本月目标")}
          </small>
          <small>
            {month} / 30 {bottles}
          </small>
        </div>
        <Bar n={month / 0.3} color="#ecf39e" />
        <small>
          {n} {bottles} · {num(kg(log))} kg · ≈ {num(kg(log) * 1.5)} kg CO₂{" "}
          {l("ຄາດຄະເນ", "est.")}
        </small>
      </div>
    </div>
  );
  const actions = [
    [Wallet, wallet, () => go(3, 3)],
    [Ticket, coupons, () => go(3, 2)],
    [Calculator, calc, () => D("calc")],
    [MessageCircle, "Eco AI", () => D("faq")],
  ];
  const hero = (
    <section className="hero">
      <Art />
      <div className="copy">
        <span className="pill">
          <Leaf size={16} /> EcoReturn Laos · Tourism-Zero
        </span>
        <h1>
          {l(
            "ປ່ຽນຂວດເປັນເງິນ",
            "Turn bottles into cash.",
            "เปลี่ยนขวดเป็นเงิน",
            "空瓶换现金",
          )}
          <br />
          <span style={{ color: "#158158" }}>
            {l(
              "ປ່ຽນຂີ້ເຫຍື້ອເປັນໂອກາດ",
              "Give waste a future.",
              "เปลี่ยนขยะเป็นโอกาส",
              "让废物变成机遇",
            )}
          </span>
        </h1>
        <div className="tabs">
          <Btn i={ScanLine} cl="primary" on={() => go(2)}>
            {scan}
          </Btn>
          <Btn
            i={MapPin}
            cl="!bg-white !text-emerald-900"
            on={() => {
              S([0, 5, 6, 7, 1, 2, 3, 4].find((i) => !stop(i)) ?? 0);
              go(1);
            }}
          >
            {near}
          </Btn>
        </div>
      </div>
    </section>
  );
  const shop = useShop({ d, change, M, l, go, page, spend, hero, lang });
  const home = (
    <>
      {shop.landing}
      <Guide l={l} go={go}/><div className="split">
        {balance}
        <div className="card stack">
          <h2>{l("ເມນູດ່ວນ", "Quick actions", "เมนูด่วน", "快捷操作")}</h2>
          <div className="grid2">
            {actions.map(([I, a, f], i) => (
              <button
                key={a}
                className="flex items-center gap-2 text-sm text-left font-bold"
                onClick={f}
              >
                <span
                  className="icon"
                  style={{
                    background: ["#ddf7e9", "#fef2c8", "#d9f4f4", "#ece7fc"][i],
                    color: ["#067451", "#9f6707", "#077678", "#6454a3"][i],
                  }}
                >
                  <I size={22} />
                </span>
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="split">
        <div className="card">
          <div className="row">
            <h2>
              {l("ລາຄາຮັບຊື້ມື້ນີ້", "Today’s demo rates", "ราคาวันนี้", "今日价格")}
            </h2>
            <small>{demo} · ₭/kg</small>
          </div>
          {mats.map((a, i) => {
            let I = [BottleWine, BottleWine, BottleWine, CupSoda, Package][i];
            return (
              <button
                key={i}
                className="row item w-full"
                onClick={() => {
                  A(i);
                  D("calc");
                }}
              >
                <span className="flex items-center gap-3">
                  <I
                    color={
                      ["#14b8a6", "#40916c", "#90a955", "#c99721", "#bd7542"][i]
                    }
                  />
                  {a}
                </span>
                <b className="flex items-center gap-2">
                  {num(prices[i])} ₭ <ChevronRight size={16} />
                </b>
              </button>
            );
          })}
        </div>
        <div className="stack">
          <div className="card">
            <div className="row">
              <h2>
                {l(
                  "ຜົນລວມທັງເຄືອຂ່າຍ",
                  "Network impact",
                  "ผลรวมเครือข่าย",
                  "回收网络",
                )}
              </h2>
              <Globe color="#40916c" />
            </div>
            <div className="row mt-4">
              {[
                [8, l("ຕູ້", "Kiosks")],
                [n + 3860, bottles],
                [num(kg(log) + 87.2), "kg"],
              ].map(([a, b]) => (
                <div key={b}>
                  <strong>{a}</strong>
                  <p>{b}</p>
                </div>
              ))}
            </div>
            <small>
              {demo} · {l("ລວມຍອດເລີ່ມຕົ້ນ", "Includes sample baseline")}
            </small>
          </div>
          <button
            className="card !bg-[#ecf39e] !text-emerald-950 text-left row"
            onClick={() => go(3, 1)}
          >
            <div>
              <small className="!text-emerald-800">01 — 03 · LAOS</small>
              <h2>Green Tourist Passport</h2>
              {cities.filter((_, i) => stamp(i)).length}/3 {l("ເມືອງ", "cities")}
            </div>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="grid2">
        {[0, 1].map((i) => (
          <button key={i} className="card row text-left" onClick={() => go(3)}>
            <Gift />
            <b>
              {gifts[i]} · {cost[i]} {pt}
            </b>
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="card">
        <h2>{l("ວິທີໃຊ້ງານ", "How it works", "วิธีใช้", "使用方法")}</h2>
        <p className="mt-2">
          {l(
            "1. ເລືອກຕູ້ ແລະ ສະແກນ QR • 2. ໃສ່ຂວດເປົ່າທີ່ສະອາດ • 3. ເລືອກເງິນ, ຄະແນນ ຫຼື ບໍລິຈາກ",
            "1. Choose a kiosk and scan • 2. Insert clean empty bottles • 3. Choose cash, points or donation",
          )}
        </p>
      </div>
    </>
  );

  const map=<RealMap {...{selected,S,l,stations,status,stop,fill,d,cities,city,mats,s,k}} start={()=>{change({k:selected});R(null);go(2)}} report={()=>D("report")}/>
  async function sync() {
    if (syncing || d.off) return;
    Y(true);
    let ids = [];
    for (const e of d.queue) {
      try {
        if (await window.sendRvmTelemetry(e)) ids.push(e.idempotency_key);
        else break;
      } catch {
        break;
      }
    }
    change((p) => ({
      queue: p.queue.filter((e) => !ids.includes(e.idempotency_key)),
      sent: p.sent + ids.length,
    }));
    Y(false);
  }
  useEffect(() => {
    if (!d.off && d.queue.length && !syncing) sync();
  }, [d.off, d.queue.length]);
  function deposit(i) {
    if (busy || stop(k) || !s || s.finish) return;
    B(true);
    let m = mat(i),
      g = [12, 20, 38, 20, 35, 15, 25, 0][i],
      id = uid();
    setTimeout(() => {
      let f = fill[k] + (g ? 1 : 0),
        x = {
          id,
          sid: s.id,
          t: now(),
          k,
          m,
          g,
          v: Math.round((g * prices[m]) / 1000),
          p: g ? 5 : 0,
        };
      change((p) => ({
        log: [x, ...p.log],
        fill: p.fill.map((a, b) => (b === k ? f : a)),
        queue: g
          ? [
              ...p.queue,
              {
                kiosk_id: "LA-" + (k + 1),
                material: ["PET", "PET_COLOR", "HDPE", "AL", "PACK"][m],
                weight_kg: g / 1000,
                fill_pct: f,
                idempotency_key: id,
              },
            ]
          : p.queue,
      }));
      B(false);
      M(
        g
          ? "✓ " + g + " g · +" + x.v + " ₭ · +5 " + pt
          : l("ສົ່ງຄືນ • ມີນ້ຳ ຫຼື ເປື້ອນ", "Rejected • dirty or liquid"),
      );
    }, 650);
  }
  function finish(mode) {
    if (d.error && mode === 0) {
      M(
        l(
          "ຈ່າຍບໍ່ສຳເລັດ • ປິດ Payment error",
          "Payment failed • disable Payment error",
        ),
      );
      return;
    }
    const r = {
      id: s.id,
      t: now(),
      k,
      mode,
      amount: mode ? -kip(batch) : 0,
      points: mode === 1 ? Math.round(kip(batch) / 10) : 0,
      v: kip(batch),
      p: pts(batch),
      kg: kg(batch),
      qty: batch.length,
      guest: s.guest,
    };
    change({ moves: [r, ...d.moves], session: null });
    R(r);
  }
  const clear = () => {
    if (!busy && !syncing && confirm(reset + "?")) {
      set({ ...fresh(), lang: d.lang, dark: d.dark });
      R(null);
      S(0);
      go(0);
    }
  };
  const receiptView = (r) => (
    <div className="card stack text-center">
      <Check className="mx-auto text-green-600" />
      <h2>
        {l("ໃບຢືນຢັນ", "Receipt")} · {modes[r.mode]}
      </h2>
      <p>
        {demo} · {r.guest ? "Guest" : "QR"} · {stations[r.k]}
        <br />
        {date(r.t)}
      </p>
      <b>
        {r.qty} × · {num(r.kg)} kg · {r.v} ₭
      </b>
      <strong>
        +{r.v + r.amount} ₭ · +{r.p + r.points} {pt}
      </strong>
      <small className="break-all">#{r.id}</small>
      <Btn i={Printer} on={() => window.print()}>
        {print}
      </Btn>
      <Btn
        cl="primary"
        on={() => {
          R(null);
          D("");
        }}
      >
        {ok}
      </Btn>
    </div>
  );
  const switchFill = (v) =>
    change({ fill: fill.map((a, b) => (b === k ? v : a)) });
  const rvm = (
    <>
      <div className="row">
        <h2>RVM · {l("ຕູ້ຈຳລອງ", "Simulator", "จำลอง", "模拟回收机")}</h2>
        {lang}
      </div>
      <div className="split">
        <div className="card stack">
          <div className="row">
            <select
              className="!max-w-[56%]"
              disabled={!!s}
              value={k}
              onChange={(e) => {
                change({ k: +e.target.value });
                R(null);
              }}
            >
              {stations.map((a, i) => (
                <option key={i} value={i}>
                  {a}
                </option>
              ))}
            </select>
            {status(k)}
          </div>
          <div className="scene">
            <Art busy={busy} />
          </div>
          <Bar
            n={fill[k]}
            color={
              fill[k] === 100
                ? "#ef4444"
                : fill[k] >= 80
                  ? "#facc15"
                  : "#22c55e"
            }
          />
          <div className="row">
            <b>
              {batch.length} × · {num(kg(batch))} kg
            </b>
            <strong>{num(kip(batch))} ₭</strong>
            <b>
              +{pts(batch)} {pt}
            </b>
          </div>
        </div>
        {receipt ? (
          receiptView(receipt)
        ) : (
          <div className="card stack">
            {!s ? (
              <>
                <h2>
                  {l("ເລີ່ມຝາກຂວດ", "Start deposit", "เริ่มฝากขวด", "开始回收")}
                </h2>
                <QR s={"ECORETURN:DEMO:LA-" + (k + 1)} />
                <small className="text-center">
                  {demo} · LA-{k + 1}
                </small>
                {[false, true].map((g, i) => (
                  <Btn
                    key={i}
                    i={g ? UserRound : ScanLine}
                    cl={g ? "" : "primary"}
                    disabled={stop(k)}
                    on={() => change({ session: { id: uid(), guest: g } })}
                  >
                    {g ? "Guest" : scan + " · Demo"}
                  </Btn>
                ))}
              </>
            ) : s.finish ? (
              <>
                <h2>{l("ເລືອກວິທີຮັບ", "Choose payout", "เลือกรับ", "选择奖励")}</h2>
                <p>
                  {l(
                    "ທຸກທາງເລືອກໄດ້ 5 ຄະແນນຕໍ່ຊິ້ນ. ແລກ 10 ກີບ ເປັນ 1 ຄະແນນ (ປັດເປັນຈຳນວນເຕັມ).",
                    "Keep 5 points per item. Convert at 10 kip per point, rounded.",
                  )}
                </p>
                {modes.slice(0, 3).map((a, i) => (
                  <Btn key={a} on={() => finish(i)}>
                    {a} ·{" "}
                    {i === 1
                      ? Math.round(kip(batch) / 10) + " " + pt
                      : kip(batch) + " ₭"}
                  </Btn>
                ))}
                <Btn on={() => change({ session: { ...s, finish: false } })}>
                  ← RVM
                </Btn>
              </>
            ) : (
              <>
                <h2>
                  {busy
                    ? l("ກຳລັງກວດ…", "Checking…")
                    : l(
                        "ໃສ່ຂວດ / ວັດສະດຸ",
                        "Insert an item",
                        "ใส่ขวด",
                        "投入瓶子",
                      )}{" "}
                  · {s.guest ? "Guest" : "QR"}
                </h2>
                <div className="grid2">
                  {[...items, l("ທົດສອບຂວດເປື້ອນ", "Test rejected item")].map(
                    (a, i) => (
                      <Btn
                        key={i}
                        disabled={busy || stop(k)}
                        on={() => deposit(i)}
                        cl={i === 7 ? "!bg-orange-100 !text-orange-900" : ""}
                      >
                        {a}
                      </Btn>
                    ),
                  )}
                </div>
                {log[0]?.sid === s.id && (
                  <p>
                    {log[0].g
                      ? mats[log[0].m] +
                        " · " +
                        log[0].g +
                        " g · " +
                        log[0].v +
                        " ₭"
                      : l("ປະຕິເສດ • ຂວດເປື້ອນ", "Rejected • dirty item")}
                  </p>
                )}
                <Btn
                  cl="primary"
                  disabled={busy}
                  on={() =>
                    change({
                      session: batch.length ? { ...s, finish: true } : null,
                    })
                  }
                >
                  {batch.length
                    ? l("ສິ້ນສຸດ", "Finish", "เสร็จสิ้น", "完成")
                    : l("ຍົກເລີກ", "Cancel")}
                </Btn>
              </>
            )}
            {stop(k) && (
              <p>{l("ຕູ້ຢຸດຮັບ • ກວດເມນູ Demo", "Stopped • see demo controls")}</p>
            )}
          </div>
        )}
      </div>
      <div className="card stack">
        <h3>Demo · {l("ທົດສອບສະຖານະ", "Test controls")}</h3>
        <div className="tabs">
          {[35, 80, 95, 100].map((a, i) => (
            <Btn key={i} disabled={busy} on={() => switchFill(a)}>
              {a}% {["Ready", "Pickup", "Urgent", "Stop"][i]}
            </Btn>
          ))}
          <Btn cl={d.off ? "active" : ""} on={() => change({ off: !d.off })}>
            Offline Queue · {d.off ? "ON" : "OFF"}
          </Btn>
          <Btn disabled={d.off || syncing} on={sync}>
            <RefreshCw size={16} /> Sync ({d.queue.length})
          </Btn>
          <Btn
            cl={d.error ? "active" : ""}
            on={() => change({ error: !d.error })}
          >
            Payment error · {d.error ? "ON" : "OFF"}
          </Btn>
          <Btn disabled={busy} on={() => change({ maint: !d.maint })}>
            {cities[2]} · Maintenance {d.maint ? "ON" : "OFF"}
          </Btn>
        </div>
        <small>
          {demo} · Sync {d.sent} ·{" "}
          {l(
            "ປິດ Maintenance ເພື່ອລອງຕູ້ຫຼວງພະບາງ",
            "Turn off Maintenance to visit Luang Prabang",
          )}
        </small>
        <Btn disabled={busy || syncing} on={clear}>
          {reset}
        </Btn>
      </div>
    </>
  );

  const history = (
    <div className="card">
      <h2>{hist}</h2>
      {!d.moves.length && !log.length && <p>—</p>}
      {d.moves.map((r) => (
        <button
          key={r.id}
          className="row item w-full text-left"
          onClick={() => {
            if (r.qty) {
              O(r);
              D("receipt");
            }
          }}
          disabled={!r.qty}
        >
          <span>
            {modes[r.mode]}
            <small className="block">{date(r.t)}</small>
          </span>
          <b>
            {r.qty ? r.v + r.amount : r.amount} ₭{" "}
            {r.qty ? " · +" + (r.p + r.points) + " " + pt + " ↗" : ""}
          </b>
        </button>
      ))}
      {log.map((r) => (
        <div key={r.id} className="row item">
          <small>
            {stations[r.k]} · {r.g ? mats[r.m] : l("ປະຕິເສດ", "Rejected")}
            <br />
            {date(r.t)}
          </small>
          <b>
            {r.g} g · {r.v} ₭
          </b>
        </div>
      ))}
    </div>
  );
  const rewards = (
    <>
      <Tabs items={[nav[3], "Passport", coupons, wallet]} v={tab} set={T} />
      {tab < 2 ? (
<Journey key={tab} passport={tab===1} {...{l,d,change,spend,gifts,pt,cost,go,cities,stamp,city,S,stop,stations}} redeem={i=>{
if(spend<cost[i])return;
change({coupons:[{i,code:"ECO-"+uid().slice(0,8).toUpperCase()},...d.coupons]});go(3,2)
}}/>
) : tab === 2 ? (
        <>
          <h2>{coupons}</h2>
          {!d.coupons.length && <Btn on={() => T(0)}>{nav[3]} →</Btn>}
          <div className="grid3">
            {d.coupons.map((a) => (
              <div className="card text-center stack" key={a.code}>
                <Tile i={a.i}/><b>{gifts[a.i]}</b>
                {a.used ? <p>{l("ໃຊ້ແລ້ວ", "Used")}</p> : <QR s={a.code} />}
                <code>{a.code}</code>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {balance}
          <form
            className="card stack"
            onSubmit={(e) => {
              e.preventDefault();
              let v = +e.target.amount.value,
                mode = +e.nativeEvent.submitter.value;
              if (v > available || v <= 0) return;
              if (d.error) return M("Demo · Payment error");
              change({
                moves: [
                  { id: uid(), mode, t: now(), points: 0, amount: -v },
                  ...d.moves,
                ],
              });
              e.target.reset();
              M(ok);
            }}
          >
            <h3>
              {l("ໃຊ້ໄດ້", "Available")} · {num(available)} ₭
            </h3>
            <input
              name="amount"
              required
              type="number"
              min="1"
              max={available}
              placeholder="LAK"
            />
            <div className="tabs">
              {[3, 2].map((i) => (
                <button key={i} className="btn" disabled={!available} value={i}>
                  {modes[i]} · Demo
                </button>
              ))}
            </div>
          </form>
          {history}
        </>
      )}
    </>
  );
  let cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - [0, 6, 29][period]);
  let filtered = log.filter((x) => x.t >= cutoff),
    good = filtered.filter((x) => x.g),
    groups = [
      sum(good, (x) => (x.m < 2 ? x.g : 0)),
      sum(good, (x) => (x.m === 2 ? x.g : 0)),
      sum(good, (x) => (x.m === 3 ? x.g : 0)),
      sum(good, (x) => (x.m === 4 ? x.g : 0)),
    ];
  const form = (type, title, placeholder) => (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        let a = e.target.txt.value.trim();
        if (!a) return;
        change({ [type]: [{ a, k: selected, t: now() }, ...d[type]] });
        e.target.reset();
        D("");
        M(ok);
      }}
    >
      <h3>{title}</h3>
      <input required name="txt" maxLength={100} placeholder={placeholder} />
      <button className="btn primary">{submit}</button>
    </form>
  );
  const account = (
    <>
      <div className="noprint">
        <div className="tabs">
          {[nav[4], "ESG", "Admin", "Partner"].map(
            (a, i) =>
              (i < 2 || shop.admin || (i === 3 && shop.vendor)) && (
                <Btn key={i} cl={tab === i ? "active" : ""} on={() => T(i)}>
                  {a}
                </Btn>
              ),
          )}
        </div>
      </div>
      {!tab ||
      (tab === 2 && !shop.admin) ||
      (tab === 3 && !shop.vendor && !shop.admin) ? (
        <>
          {shop.profile}
          {balance}
          {history}
          <Btn on={clear} disabled={busy || syncing}>
            {reset}
          </Btn>
        </>
      ) : (
        <>
          <div className="row">
            <h2>Waste to Wealth · {["", "ESG", "Admin", "Partner"][tab]}</h2>
            <Btn i={Printer} on={() => window.print()}>
              {print}
            </Btn>
          </div>
          <Tabs
            items={[l("ມື້ນີ້", "Today"), l("7 ມື້", "Weekly"), l("30 ມື້", "Monthly")]}
            v={period}
            set={F}
          />
          <p>
            {demo} · {cutoff.toLocaleDateString("en-GB")} –{" "}
            {new Date().toLocaleDateString("en-GB")} ·{" "}
            {l("ລາຍການໃນເຄື່ອງນີ້", "This device")}
          </p>
          <div className="grid4">
            {[
              [bottles, count(good)],
              ["kg", num(kg(good))],
              [l("ມູນຄ່າ", "Value"), num(kip(good)) + " ₭"],
              ["≈ CO₂ kg", num(1.5 * kg(good))],
            ].map(([a, v]) => (
              <div className="card" key={a}>
                <p>{a}</p>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className="card">
            <h3>{l("ນ້ຳໜັກຕາມປະເພດ", "Weight by material")}</h3>
            {groups.map((v, i) => (
              <div key={i}>
                <div className="row">
                  <span>{["PET", "HDPE", mats[3], mats[4]][i]}</span>
                  <b>{v} g</b>
                </div>
                <Bar
                  n={(100 * v) / Math.max(1, ...groups)}
                  color={["#40916c", "#14b8a6", "#90a955", "#e6ae22"][i]}
                />
              </div>
            ))}
            <small>
              {l("ປະຕິເສດ", "Rejected")} · {filtered.length - good.length} · CO₂{" "}
              {l("ຄາດຄະເນ", "estimate")} 1.5 kg/kg · {pt} {pts(good)}
            </small>
          </div>
          {tab === 2 && (
            <>
              <div className="card">
                <h2>⚠ {l("ແຈ້ງເຕືອນ", "Alerts")}</h2>
                {d.off && <p>Offline</p>}
                {d.error && <p>Payment error</p>}
                <p>Queue · {d.queue.length}</p>
                {stations.map(
                  (a, i) =>
                    (fill[i] >= 80 || stop(i)) && (
                      <div className="row item" key={i}>
                        {a}
                        {status(i)}
                      </div>
                    ),
                )}
                {d.reports.map((a, i) => (
                  <p className="break-words" key={i}>
                    {stations[a.k]} · {a.a}
                  </p>
                ))}
              </div>
              <div className="card">
                <h3>{l("ເກັບຂົນ • ສົ່ງໂຮງງານ", "Collector / recycler log")}</h3>
                {stations.map((a, i) => (
                  <div className="row item" key={i}>
                    <span>
                      {a} · {fill[i]}%
                    </span>
                    <Btn
                      disabled={!fill[i] || busy || (s && k === i)}
                      on={() =>
                        change({
                          collections: [
                            { k: i, t: now(), v: fill[i] },
                            ...d.collections,
                          ],
                          fill: fill.map((v, j) => (i === j ? 0 : v)),
                        })
                      }
                    >
                      {l("ເກັບ", "Collect")}
                    </Btn>
                  </div>
                ))}
                <table className="w-full text-sm">
                  <tbody>
                    {d.collections
                      .filter((x) => x.t >= cutoff)
                      .map((a) => (
                        <tr key={a.t}>
                          <td>{date(a.t)}</td>
                          <td>{stations[a.k]}</td>
                          <td>{a.v}%</td>
                          <td>Demo R1</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {tab === 3 && (
            <>
              <div className="card stack">
                <h3>
                  {l("ກວດ ແລະ ໃຊ້ຄູປອງ", "Check and use coupon")} ·{" "}
                  {d.coupons.filter((x) => x.used).length}/{d.coupons.length}
                </h3>
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    let c = d.coupons.find(
                      (x) =>
                        x.code === e.target.code.value.trim().toUpperCase(),
                    );
                    if (!c || c.used)
                      return M(l("ບໍ່ພົບ ຫຼື ໃຊ້ແລ້ວ", "Invalid or used"));
                    if (confirm(gifts[c.i] + " · " + ok + "?")) {
                      change({
                        coupons: d.coupons.map((x) =>
                          x === c ? { ...x, used: true } : x,
                        ),
                      });
                      M(ok);
                    }
                  }}
                >
                  <input name="code" required placeholder="ECO-XXXXXXXX" />
                  <button className="btn primary">
                    {l("ກວດລະຫັດ", "Check code")}
                  </button>
                </form>
              </div>
              <div className="card">
                {form(
                  "requests",
                  l("ຂໍຕິດຕັ້ງຕູ້", "Request placement"),
                  l("ໂຮງແຮມ / ຮ້ານ ແລະ ສະຖານທີ່", "Hotel/shop & location"),
                )}
                {d.requests.map((a, i) => (
                  <p className="break-words" key={i}>
                    {a.a} · Demo
                  </p>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
  const panel =
    drawer === "report" ? (
      form("reports", stations[selected], l("ອະທິບາຍບັນຫາ", "Describe issue"))
    ) : drawer === "receipt" && old ? (
      receiptView(old)
    ) : drawer === "calc" ? (
      <>
        <h2>{calc}</h2>
        <select value={material} onChange={(e) => A(+e.target.value)}>
          {mats.map((a, i) => (
            <option key={i} value={i}>
              {a}
            </option>
          ))}
        </select>
        <label>
          kg
          <input
            type="number"
            min="0"
            step=".001"
            value={weight}
            onChange={(e) => W(e.target.value)}
          />
        </label>
        <p>
          × {num(prices[material])} ₭/kg · {demo}
        </p>
        <strong>{num(Math.max(0, +weight) * prices[material])} ₭</strong>
      </>
    ) : drawer === "faq" ? (
      <>
        <h2>Eco AI · Offline FAQ</h2>
        <Tabs
          items={[near, calc, nav[3], l("ຂວດແບບໃດ?", "Which bottles?")]}
          v={faq}
          set={Q}
        />
        <p>
          {
            [
              l("ເບິ່ງຈຸດສີຂຽວໃນແຜນທີ່.", "Choose a green pin on the map."),
              l("ນ້ຳໜັກ kg × ລາຄາຈຳລອງ.", "Weight in kg × demo rate."),
              l(
                "ຮັບ 5 ຄະແນນຕໍ່ຊິ້ນ. ແລກໄດ້ຈາກ 100 ຄະແນນ.",
                "5 points per item. Redeem from 100.",
              ),
              l(
                "ຂວດ PET ແລະ HDPE ສະອາດ ແລະ ເປົ່າ.",
                "Clean, empty PET and HDPE bottles.",
              ),
            ][faq]
          }
        </p>
        <Btn on={() => (faq === 1 ? D("calc") : go([1, 0, 3, 2][faq]))}>→</Btn>
      </>
    ) : (
      <>
        <h2>{notes}</h2>
        <b>Tourism-Zero Innovation Hackathon</b>
        <p>
          National University of Laos · Faculty of Economics and Business
          Management
        </p>
        <p>Alisa Thepphavong · Team Lead · 7 members</p>
        <p>
          {l(
            "ທຸກລາຍການເປັນການຈຳລອງໃນເຄື່ອງນີ້. QR ບໍ່ເປີດກ້ອງ. ເມື່ອປິດ Offline Queue ຈະລອງສົ່ງອີກຄັ້ງ.",
            "Local demo. QR simulates a scan without a camera. Turn off Offline Queue to retry.",
          )}
        </p>
        <p>
          [ASSUMPTION] Rates, weights, margins, QR, wallet, kiosk placements,
          stamps, coupons, network baseline (3,860 bottles, 87.2 kg) and +1% per
          item are simulated. CO₂ ≈ 1.5 × collected kg for illustration only.
          Collection does not prove recycling.
        </p>
        <p>
          [TO VERIFY] BCEL One, LDB, local recyclers, venue placements and
          payouts are unconnected. No live accounts or transfers. Sync is
          simulated unless configured.
        </p>
        <Btn on={clear} disabled={busy || syncing}>
          {reset}
        </Btn>
      </>
    );
  return (
    <>
      <header>
        <div className="wrap">
          <button className="logo text-left" onClick={() => go(0)}>
            <span className="icon">
              <Recycle />
            </span>
            <span>
              Waste to Wealth<small>ECORETURN LAOS</small>
            </span>
          </button>
          <nav>
            {nav.map((a, i) => {
              let I = [House, MapPin, ScanLine, Gift, UserRound][i];
              return (
                <button
                  key={i}
                  className={
                    (i === page ? "active " : "") + (i === 2 ? "scan" : "")
                  }
                  onClick={() => go(i)}
                >
                  <I size={21} />
                  {a}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-1">
            {lang}
            <button
              className="icon"
              aria-label="Theme"
              onClick={() => change({ dark: !d.dark })}
            >
              {d.dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              aria-label={notes}
              className="icon"
              onClick={() => D("notes")}
            >
              <Info size={19} />
            </button>
          </div>
        </div>
      </header>
      <main key={page} className="stack appear">
        {lost && <p>Storage unavailable · Session only</p>}
        {s && page !== 2 && (
          <Btn on={() => go(2)}>
            RVM · {l("ກັບໄປຢືນຢັນຍອດຊົ່ວຄາວ", "Resume pending credit")} →
          </Btn>
        )}
        {page !== 0 && (
          <small className="noprint">● {demo} · EcoReturn Laos</small>
        )}
        {shop.gate || [home, map, rvm, rewards, account][page]}
        <button onClick={() => D("notes")} className="muted text-sm p-2">
          Tourism-Zero · {demo} · {notes} ↗
        </button>
      </main>
      {!shop.gate && shop.bar}
      {shop.modal}
      {drawer && (
        <div className="overlay" onClick={() => D("")}>
          <div
            className="drawer stack"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row">
              <small>{demo}</small>
              <Btn i={X} on={() => D("")} />
            </div>
            {panel}
          </div>
        </div>
      )}
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
    </>
  );
}
class Boundary extends React.Component {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  render() {
    return this.state.bad ? (
      <div className="card stack">
        <h2>EcoReturn Laos</h2>
        <p>ເປີດໜ້າບໍ່ສຳເລັດ • Please reload</p>
        <button className="btn" onClick={() => location.reload()}>
          ໂຫຼດຄືນ
        </button>
        <button
          className="btn"
          onClick={() => {
            if (confirm("Reset demo?")) {
              localStorage.removeItem(key);
              location.reload();
            }
          }}
        >
          Reset demo
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")).render(
  <Boundary>
    <App />
  </Boundary>,
);

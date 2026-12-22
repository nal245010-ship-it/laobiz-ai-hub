import Gallery from "./Gallery";
import { QRCodeSVG as DemoQR } from "qrcode.react";
import React, { useState as use, useEffect, useRef } from "react";
import {
  Search,
  ShoppingCart,
  ScanLine,
  ShoppingBag,
  House,
  BookOpen,
  Recycle,
  Bell,
  Heart,
  Check,
  Plus,
  Minus,
  Truck,
  MapPin,
  Phone,
  UserRound,
  X,
  ArrowRight,
  Leaf,
  ChevronRight,
  Printer,
} from "lucide-react";
import Product, { compress } from "./Product";
import { initial, apply, bill, sum } from "./market.mjs";
const server = window.ECO_SERVER,
  uid = () => crypto.randomUUID?.() || Date.now() + "-demo",
  fmt = (v) => v.toLocaleString("en-US"),
  money = (v) => fmt(v) + " ₭",
  date = (t) => new Date(t).toLocaleString("en-GB");
async function api(path, data = {}) {
  const r = await fetch("/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(9000),
  });
  const x = await r.json();
  if (!r.ok) throw Error(x.error);
  return x;
}
const roles = ["user", "vendor", "admin"];
export default function useShop({
  d,
  change,
  M,
  l,
  go,
  page,
  spend,
  hero,
  lang,
}) {
  const [remote, U] = use(null),
    [panel, H] = use(""),
    [q, Q] = use(""),
    [cat, C] = use(0),
    [slide, V] = use(0),
    [item, I] = use(""),
    [pick, K] = use(true),
    [pay, Y] = use(0),
    [busy, B] = use(false),
    [fav, F] = use(false),
    [loading, L] = use(true),
    [retry, J] = use(() => {
      try {
        return server
          ? JSON.parse(sessionStorage.getItem("eco.pending"))
          : null;
      } catch {
        return null;
      }
    }),
    [tick, Z] = use(0),
    [otp, A] = use(""),
    [phone, W] = use(""),
    [selected, O] = use(""),
    [hotline, N] = use(d.phone || ""),
    touch = useRef(null),
    lock = useRef(false);
  let actor = server ? remote?.user : d.actor,
    me = actor || { id: "guest", role: "guest" },
    m = (server ? remote?.market : d.market) || initial(),
    admin = me.role === "admin",
    vendor =
      me.role === "vendor" ||
      m.vendors.some((a) => a.owner === me.id && a.status === "approved"),
    role = admin ? 2 : vendor ? 1 : 0,
    points = server ? remote?.points || 0 : spend;
  const cart = d.cart || {},
    lines = m.products
      .filter((p) => cart[p.id] > 0 && p.status === "approved")
      .map((p) => ({ ...p, qty: cart[p.id] })),
    total = bill(lines, pick),
    count = sum(lines, (x) => x.qty),
    orders = m.orders.filter(
      (x) => admin || x.owner === me.id || (vendor && x.seller === me.id),
    ),
    o = orders.find((a) => a.id === selected) || orders[0],
    product = m.products.find((x) => x.id === item),
    likes = d.likes || [];
  const cats = [
      l("ທັງໝົດ", "All"),
      l("ຜ້າ", "Textiles"),
      l("ຂອງໃຊ້", "Homeware"),
      l("ເຈ້ຍ", "Paper"),
      l("ຈຸດຮັບ", "Drop-off"),
    ],
    labels = [l("ຜູ້ໃຊ້", "User"), l("ຜູ້ຂາຍ", "Vendor"), "Admin"],
    stages = [
      l("ຢືນຢັນ", "Confirmed"),
      l("ຫຸ້ມຫໍ່", "Packed"),
      l("ກຳລັງສົ່ງ", "On the way"),
      l("ສົ່ງແລ້ວ", "Delivered"),
    ],
    methods = [
      l("ເງິນສົດປາຍທາງ", "Cash on delivery"),
      l("ໂອນ / QR", "Transfer / QR"),
      "Eco Points",
    ],
    basket = l("ກະຕ່າ", "Cart"),
    track = l("ຕິດຕາມສິນຄ້າ", "Track orders"),
    login = l("ເຂົ້າລະບົບ", "Sign in"),
    project = l("ສະໝັກໂຄງການ", "Apply as vendor"),
    add = l("ເພີ່ມສິນຄ້າ", "List product"),
    terms = l("ເງື່ອນໄຂ ແລະ ຄວາມລັບ", "Terms & privacy"),
    account = l("ບັນຊີການຂາຍ", "Sales ledger"),
    submit = l("ສົ່ງກວດ", "Submit"),
    name = (p) => (d.lang && p.en ? p.en : p.name),
    closed = l("ປິດບັນຊີ", "Close books"),
    demo = server ? "Server · Demo payments" : "Offline Demo",
    details = l("ສະພາບ / ມາດຕະຖານ", "Condition / standard"),
    safety = l("ຄວາມປອດໄພ", "Safety"),
    market = l("ຕະຫຼາດຣີໄຊເຄິນ", "Recycled goods");
  useEffect(() => {
    try {
      if (server) sessionStorage.setItem("eco.pending", JSON.stringify(retry));
    } catch {}
  }, [retry]);
  const show = (a) => H(a),
    session = () => show(actor ? "profile" : "login");
  useEffect(() => {
    let id = setTimeout(() => L(false), 350);
    if (server)
      api("state")
        .then(U)
        .catch(() => {});
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (server && actor) {
      let live = true,
        id = setInterval(() => {
          if (!lock.current)
            api("state")
              .then((x) => {
                if (live && !lock.current) {
                  let old = remote?.market?.orders[0],
                    latest = x.market.orders[0];
                  if (latest && latest.updated !== old?.updated)
                    notify(stages[latest.stage]);
                  U(x);
                }
              })
              .catch((e) => {
                if (e.message === "Login required") U(null);
              });
        }, 10000);
      return () => {
        live = false;
        clearInterval(id);
      };
    }
  }, [actor?.id, remote?.market?.orders[0]?.updated, d.notify]);
  useEffect(() => {
    if (page || panel || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let id = setInterval(() => V((x) => (x + 1) % 3), 8500);
    return () => clearInterval(id);
  }, [page, panel, tick]);
  useEffect(() => {
    if (!panel) return;
    let key = (e) => {
      if (e.key === "Escape") H("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel]);
  function notify(s) {
    M(s);
    if (d.notify && window.Notification?.permission === "granted")
      try {
        new Notification("EcoReturn Laos", { body: s });
      } catch {}
  }
  async function run(a, next = "profile") {
    if (lock.current) return;
    if (retry && retry.id === me.id && retry.a.key !== a.key)
      return M("Retry pending");
    if (!actor) return show("login");
    lock.current = true;
    B(true);
    a.key ??= uid();
    try {
      let upd = {};
      if (server) {
        let x = await api("action", a);
        U(x);
        J(null);
      } else upd.market = apply(m, me, a, points);
      if (a.type === "buy") {
        upd.cart = {};
        O(a.key);
      }
      change(upd);
      show(next);
      notify(l("ບັນທຶກແລ້ວ", "Saved") + " ✓");
    } catch (e) {
      if (server && ["TypeError", "TimeoutError"].includes(e.name))
        J({ a, next, id: me.id });
      else if(server) J(null);
      M(e.message);
    } finally {
      B(false);
      lock.current = false;
    }
  }
  function qty(p, n) {
    if (n > p.stock && n > (cart[p.id]||0)) return M(l("ສິນຄ້າບໍ່ພໍ", "Stock unavailable"));
    if (lines.some((x) => x.owner !== p.owner))
      return M(l("ແຍກກະຕ່າຕາມໂຄງການ", "Check out one project at a time"));
    change({ cart: { ...cart, [p.id]: Math.max(0, n) } });
    M(n > 0 ? name(p) + " × " + n : basket + " ✓");
  }
  function counter(p) {
    return (
      <div className="tabs stepper">
        {cart[p.id] > 0 && (
          <>
            <button aria-label="Minus" onClick={() => qty(p, cart[p.id] - 1)}>
              <Minus size={16} />
            </button>
            <strong className="popQty" key={cart[p.id]}>{cart[p.id]}</strong>
          </>
        )}
        <button
          aria-label="Add"
          disabled={!p.stock || cart[p.id] >= p.stock}
          className="primary"
          onClick={() => qty(p, (cart[p.id] || 0) + 1)}
        >
          <Plus size={18} />
        </button>
      </div>
    );
  }
  const link = (a, b) => (
    <button className="row item w-full text-left" onClick={() => show(b)}>
      {a}
      <ChevronRight size={17} />
    </button>
  );
  const found = m.products.filter(
    (p) =>
      p.status === "approved" &&
      (!cat || p.cat === cat) &&
      (!fav || likes.includes(p.id)) &&
      (p.name + " " + (p.en || "") + " " + p.detail)
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const landing = (
    <>
      {retry && retry.id === me.id && (
        <button className="btn" onClick={() => run(retry.a, retry.next)}>
          ↻ Retry
        </button>
      )}
      <div className="shopSearch">
        <label>
          <Search size={20} />
          <input
            type="search"
            placeholder={l("ຄົ້ນຫາສິນຄ້າຣີໄຊເຄິນ…", "Search recycled goods…")}
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <button aria-label="Scan" onClick={() => go(2)}>
            <ScanLine />
          </button>
        </label>
        <button className="icon" aria-label="Favorites" onClick={() => F(!fav)}>
          <Heart size={20} fill={fav ? "currentColor" : "none"} />
        </button>
        <button
          aria-label="Cart"
          className="icon relative"
          onClick={() => show("cart")}
        >
          <ShoppingCart size={20} />
          {count > 0 && <sup>{count}</sup>}
        </button>
        <button className="icon" aria-label="Login" onClick={session}>
          <UserRound size={20} />
        </button>
      </div>
      <section
        className="slider"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 44) {
            V((slide + (dx > 0 ? 2 : 1)) % 3);
            Z(tick + 1);
          }
        }}
      >
        <div key={slide} className="slide">
          {slide === 0 ? (
            hero
          ) : (
            <div className={"hero promo promo" + slide}>
              <div className="copy">
                <b>EcoReturn Laos · 0{slide + 1}</b>
                <h1>{slide === 1 ? market : "Green Tourist Passport"}</h1>
                <button
                  className="btn lime"
                  onClick={() =>
                    slide === 1
                      ? document.getElementById("goods").scrollIntoView()
                      : go(3, 1)
                  }
                >
                  {slide === 1
                    ? l("ເບິ່ງສິນຄ້າ", "Shop now")
                    : l("ສະສົມສະແຕມ", "Collect stamps")}{" "}
                  <ArrowRight />
                </button>
              </div>
              <Product p={{ art: slide === 1 ? 0 : 2 }} />
            </div>
          )}
        </div>
        <div className="dots">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              aria-label={"Banner " + (i + 1)}
              onClick={() => {
                V(i);
                Z(tick + 1);
              }}
              className={i === slide ? "chosen" : ""}
            />
          ))}
        </div>
      </section>
      <div className="cats">
        {cats.map((a, i) => {
          let Icon = [ShoppingBag, Leaf, House, BookOpen, Recycle][i];
          return (
            <button
              key={i}
              className={cat === i ? "chosen" : ""}
              onClick={() => {
                if (i === 4) go(1);
                else C(i);
              }}
            >
              <Icon />
              {a}
            </button>
          );
        })}
      </div>
      <button
        className="plan row"
        onClick={() => {
          O("");
          show("track");
        }}
      >
        <span className="flex items-center gap-2 text-left">
          <Bell size={20} />
          {orders[0]
            ? stages[orders[0].stage] + " · #" + orders[0].id.slice(0, 6)
            : l("ແຜນຮັບ–ສົ່ງ", "Pickup & delivery")}
        </span>
        <span className="pill primary">{track} →</span>
      </button>
      <div className="row" id="goods">
        <h2>
          {fav ? "♡ " : ""}
          {market}
        </h2>
        <button
          className="muted"
          onClick={() => {
            Q("");
            C(0);
            F(false);
          }}
        >
          {cats[0]} · {found.length}
        </button>
      </div>
      <div className="products">
        {found.map((p) => (
          <article
            key={p.id}
            className={"card goods " + (loading ? "skeleton" : "")}
          >
            <button
              className="w-full"
              onClick={() => {
                I(p.id);
                show("detail");
              }}
            >
              <Product p={p} alt={name(p)} />
              <h3>{name(p)}</h3>
            </button>
            <button
              className="heart"
              aria-pressed={likes.includes(p.id)} aria-label={l("ມັກ","Favorite")+" "+name(p)}
              onClick={() =>
                change({
                  likes: likes.includes(p.id)
                    ? likes.filter((x) => x !== p.id)
                    : [...likes, p.id],
                })
              }
            >
              <Heart
                size={17}
                fill={likes.includes(p.id) ? "currentColor" : "none"}
              />
            </button>
            <div className="row flex-wrap">
              <b>{money(p.price)}</b>
              {counter(p)}
            </div>
          </article>
        ))}
      </div>
      {!found.length && <p>{l("ບໍ່ພົບສິນຄ້າ", "No matching products")}</p>}
    </>
  );
  const bar =
    count > 0 && page === 0 && !panel ? (
      <button className="floating row" onClick={() => show("cart")}>
        <b key={count}>
          <ShoppingCart size={19} />
          {count} · {money(total.goods)}
        </b>
        <span>{l("ເບິ່ງກະຕ່າ", "View cart")} →</span>
      </button>
    ) : null;
  function signin(id) {
    change({
      actor: { id: ["visitor", "project", "manager"][id], role: roles[id] },
    });
    show(lines.length && id === 0 ? "cart" : "profile");
  }
  const sign = (
    <>
      <h2>
        {login} · {demo}
      </h2>
      {server ? (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              U(await api("login", Object.fromEntries(new FormData(e.target))));
              show("");
            } catch (e) {
              M(e.message);
            }
          }}
        >
          <input required type="email" name="email" placeholder="Email" />
          <input
            required
            type="password"
            name="password"
            placeholder="Password"
          />
          <button className="btn primary">{login}</button>
        </form>
      ) : (
        <>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!otp) A(String(Math.floor(Math.random() * 900000) + 100000));
              else if (e.target.pin.value === otp) {
                signin(0);
                A("");
                W("");
              } else M("OTP ✕");
            }}
          >
            <input
              type="tel"
              placeholder="Demo · 020…"
              required
              pattern="[0-9+ ]{7,16}"
              value={phone}
              onChange={(e) => {
                W(e.target.value);
                A("");
              }}
            />
            {otp && (
              <>
                <b>Demo OTP · {otp}</b>
                <input name="pin" inputMode="numeric" placeholder="OTP" />
              </>
            )}
            <button className="btn primary">{otp ? login : "Demo OTP"}</button>
          </form>
          <p>{l("ລອງສິດໃນເຄື່ອງນີ້ • ບໍ່ສົ່ງ SMS", "Local role preview • No SMS")}</p>
          {labels.map((a, i) => (
            <button className="btn" key={i} onClick={() => signin(i)}>
              Demo · {a}
            </button>
          ))}
        </>
      )}
      {link(terms, "terms")}
    </>
  );
  const rules = (
    <>
      <h2>{terms}</h2>
      {[
        [
          l("ການນຳໃຊ້", "Use"),
          l(
            "ຕົ້ນແບບເພື່ອສາທິດ. ລາຄາ, QR, ຄະແນນ ແລະ ການຈ່າຍເງິນເປັນການຈຳລອງ. ຫ້າມໂອນເງິນຈິງ.",
            "Demo prices, points and QR. No real payments.",
          ),
        ],
        [
          l("ຄວາມລັບ", "Privacy"),
          l(
            "ໃຊ້ຊື່ ແລະ ທີ່ຢູ່ສົມມຸດ. ຂໍ້ມູນເກັບໃນເຄື່ອງ. ໂໝດ Server ເກັບບັນຊີ ແລະ ຄຳສັ່ງຊື້ ໃຫ້ຜູ້ຂາຍ ແລະ Admin ຈັດສົ່ງ. ຕິດຕໍ່ Admin ເພື່ອຂໍລຶບ.",
            "Use fictional details. Local storage on this device. Server stores accounts and orders shared with seller and admin for fulfillment. Contact admin for deletion.",
          ),
        ],
        [
          l("ຮັບ–ສົ່ງ", "Delivery"),
          l(
            "ຮັບເອງຟຣີ ຫຼື ສົ່ງ 15,000 ກີບ. ຫຼັງ 16:00 ເຂົ້າຮອບມື້ຕໍ່ໄປ. ບໍ່ມາຮັບໃນ 24 ຊົ່ວໂມງ ໃຫ້ຕິດຕໍ່ນັດໃໝ່.",
            "Pickup free or delivery 15,000 kip. After 16:00 next day. Contact us to reschedule after 24h no-show.",
          ),
        ],
        [
          l("ຮັບປະກັນ / ຄືນ", "Warranty / returns"),
          l(
            "ແຈ້ງສິນຄ້າຜິດ ຫຼື ເສຍຫາຍພາຍໃນ 7 ວັນ ພ້ອມຮູບ ແລະ ເລກສັ່ງຊື້ ເພື່ອຂໍປ່ຽນ ຫຼື ຄືນ.",
            "Report defects or wrong items within 7 days with photo and order ID for return or exchange.",
          ),
        ],
      ].map(([a, b]) => (
        <div key={a}>
          <h3>{a}</h3>
          <p>{b}</p>
        </div>
      ))}
    </>
  );

  const profile = (
    <>
      <h2>
        {labels[role]} · {demo}
      </h2>
      <p>
        {me.id} · {points} Eco Points
      </p>
      {link(basket, "cart")}
      {link(track, "track")}
      {!admin &&
        !vendor &&
        (m.vendors.some((v) => v.owner === me.id && v.status === "pending") ? (
          <p>{l("ລໍຖ້າອະນຸມັດ", "Pending approval")}</p>
        ) : (
          link(project, "join")
        ))}
      {(admin || vendor) && (
        <>
          {link(add, "list")}
          {link(account, "ledger")}
          {m.products
            .filter((x) => x.t && (admin || x.owner === me.id))
            .map((p) => (
              <p key={p.id}>
                {p.name} · {p.status}
              </p>
            ))}
        </>
      )}
      {admin && link(l("ກວດໂຄງການ / ສິນຄ້າ", "Review queue"), "review")}
      {link(terms, "terms")}
      {link(l("ແຈ້ງເຕືອນ / ຕິດຕໍ່", "Alerts / contact"), "contact")}
      <button
        className="btn"
        onClick={async () => {
          if (server) {
            try {
              await api("logout");
              U(null);
            } catch {
              return M("Offline");
            }
          }
          change({ actor: null, cart: {} });
          J(null);
          show(server ? "" : "login");
          go(0);
        }}
      >
        {l("ອອກຈາກລະບົບ", "Sign out")}
      </button>
    </>
  );
  function desc(p) {
    return (
      <>
        <Gallery p={p} items={panel==="detail"?found:[]} select={I} l={l} name={name}/>
        <h2>{name(p)}</h2>
        <b>
          {money(p.price)} · {Math.ceil(p.price / 100)} Eco Points
        </b>
        <p>
          {p.detail} · {l("ຄົງເຫຼືອ", "Stock")} {p.stock}
        </p>
        <h3>{details}</h3>
        <p>
          {p.condition ||
            l(
              "ຜະລິດໃໝ່ຈາກວັດສະດຸໃຊ້ຄືນ • ກວດຮູບຮ່າງແລ້ວ (Demo)",
              "Upcycled · visual check (demo)",
            )}
        </p>
        <h3>{safety}</h3>
        <p>
          {p.safety ||
            l(
              "ໃຊ້ໃນບ້ານ ບໍ່ໃຊ້ໃສ່ອາຫານ ຫຼື ໃກ້ໄຟ.",
              "Indoor use. Keep away from food and heat.",
            )}
        </p>
      </>
    );
  }
  const checkout = (
    <>
      <h2>
        {basket} · {count}
      </h2>
      {!actor && (
        <button className="btn primary" onClick={session}>
          {login}
        </button>
      )}
      {lines.map((p) => (
        <div className="row flex-wrap" key={p.id}>
          <div className="miniPic"><Product p={p} alt={name(p)}/></div>
          <b className="flex-1">
            {name(p)}
            <small className="block">{money(p.price * p.qty)}</small>
          </b>
          {counter(p)}
        </div>
      ))}
      {count ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              {
                type: "buy",
                lines: lines.map(({ id, qty }) => ({ id, qty })),
                to: e.target.dest.value,
                pickup: pick,
                pay,
              },
              "track",
            );
          }}
        >
          <select value={+pick} onChange={(e) => K(!!+e.target.value)}>
            <option value="1">{l("ຮັບເອງ · ມຊ", "Pickup · NUOL")}</option>
            <option value="0">{l("ຈັດສົ່ງ", "Delivery")}</option>
          </select>
          <input
            required
            name="dest"
            maxLength="140"
            placeholder={
              pick
                ? l("ຊື່ຜູ້ຮັບສົມມຸດ", "Demo recipient")
                : l("ຜູ້ຮັບ / ທີ່ຢູ່ສົມມຸດ", "Demo name & address")
            }
          />
          <select name="pay" value={pay} onChange={(e) => Y(+e.target.value)}>
            {methods.map((a, i) => (
              <option key={i} value={i}>
                {a}
              </option>
            ))}
          </select>
          {pay === 1 && (
            <div className="text-center">
              <DemoQR value={"DEMO-ONLY:" + total.total} />
              <small>{l("QR ຈຳລອງ ຫ້າມໂອນເງິນ", "Demo QR · no payment")}</small>
            </div>
          )}
          <p>
            {l("ຄ່າສົ່ງ", "Delivery")} {money(total.fee)} ·{" "}
            {l("ປິດຮັບ 16:00", "Cutoff 16:00")}
          </p>
          <strong>
            {pay === 2
              ? total.points + " / " + points + " Eco Points"
              : money(total.total)}
          </strong>
          {pay === 2 && <small>100 ₭ = 1 Eco Point</small>}
          <label>
            <input type="checkbox" required /> {l("ຍອມຮັບ", "Accept")}{" "}
            <button
              type="button"
              className="underline"
              onClick={() => show("terms")}
            >
              {terms}
            </button>
          </label>
          <button
            className="btn primary"
            disabled={
              !actor || busy || !!retry || (pay === 2 && total.points > points)
            }
          >
            {actor ? l("ຢືນຢັນສັ່ງຊື້", "Place order") : login}
          </button>
        </form>
      ) : (
        <p>{l("ກະຕ່າຫວ່າງ", "Empty cart")}</p>
      )}
    </>
  );
  const tracking = (
    <>
      <h2>{track}</h2>
      {!server && o && !admin && !vendor && o.stage < 3 && (
        <small>
          {l(
            "ເຂົ້າ Demo Admin ຫຼື ບັນຊີຜູ້ຂາຍເພື່ອປ່ຽນສະຖານະ",
            "Switch to Demo Admin or the seller to advance delivery.",
          )}
        </small>
      )}
      {o ? (
        <>
          <select value={o.id} onChange={(e) => O(e.target.value)}>
            {orders.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.id.slice(0, 7)} · {stages[a.stage]}
              </option>
            ))}
          </select>
          <div className="route">
            <svg viewBox="0 0 360 188">
              <rect width="360" height="188" fill="#e7eddf" />
              <path
                stroke="white"
                strokeWidth="10"
                fill="none"
                d="M0 42H360M0 92H360M0 144H360M38 0V188M105 0V188M180 0V188M250 0V188M321 0V188"
              />
              <path
                stroke="#a4dae9"
                strokeWidth="20"
                fill="none"
                d="M0 12Q157-3 221 145T400 120"
              />
              <path
                stroke="#14845a"
                strokeWidth="6"
                fill="none"
                d="M38 144H105V92H250V42H321"
              />
              <circle cx="38" cy="144" r="10" fill="#075644" />
              <circle cx="321" cy="42" r="10" fill="#075644" />
              <circle
                style={{
                  transform:
                    "translate(" +
                    [38, 105, 250, 321][o.stage] +
                    "px," +
                    [144, 92, 92, 42][o.stage] +
                    "px)",
                  transition: "transform .55s",
                }}
                r="9"
                stroke="#064e3b"
                strokeWidth="4"
                fill="#facc15"
              />
            </svg>
            <small>
              Demo · {o.pickup ? "NUOL → Pickup" : "NUOL → " + o.to}
            </small>
          </div>
          <div className="steps">
            {stages.map((a, i) => (
              <span key={i} className={i <= o.stage ? "done" : ""}>
                {a}
              </span>
            ))}
          </div>
          <p>
            {date(o.updated)} · {methods[o.method]} · {o.to}
          </p>
          {o.lines.map((p) => (
            <b key={p.id}>
              {name(p)} × {p.qty}
            </b>
          ))}
          <strong>
            {o.method === 2 ? o.points + " Eco Points" : money(o.total)}
          </strong>
          {o.stage < 3 && (admin || (vendor && o.seller === me.id)) ? (
            <button
              className="btn primary"
              disabled={busy}
              onClick={() =>
                run({ type: "advance", id: o.id, stage: o.stage }, "track")
              }
            >
              → {stages[o.stage + 1]}
            </button>
          ) : null}
        </>
      ) : (
        <p>
          {l(
            "ຍັງບໍ່ມີລາຍການ • ຮັບເອງຟຣີ ຫຼື ສົ່ງ 15,000 ກີບ",
            "No orders · Free pickup or 15,000 kip delivery",
          )}
        </p>
      )}
      {link(terms, "terms")}
      {link(l("ຕິດຕໍ່ດ່ວນ", "Urgent contact"), "contact")}
    </>
  );
  const review = (
    <>
      <h2>{l("ລໍຖ້າກວດ", "Pending")}</h2>
      {[...m.vendors, ...m.products]
        .filter((p) => p.status === "pending")
        .map((p) => (
          <form
            className="card stack"
            key={p.id || p.owner}
            onSubmit={(e) => {
              e.preventDefault();
              run(
                {
                  type: p.id ? "review" : "reviewVendor",
                  id: p.id || p.owner,
                  ok: e.nativeEvent.submitter.value === "yes",
                  checked: e.target.check.checked,
                },
                "review",
              );
            }}
          >
            {p.id ? (
              desc(p)
            ) : (
              <p>
                {p.name} · {p.detail}
              </p>
            )}
            <label>
              <input type="checkbox" name="check" required />{" "}
              {l(
                "ກວດແຫຼ່ງທີ່ມາ, ສະພາບ ແລະ ຄວາມປອດໄພແລ້ວ",
                "Origin, condition and safety checked",
              )}
            </label>
            <button className="btn primary" value="yes">
              {l("ອະນຸມັດ", "Approve")}
            </button>
            <button formNoValidate className="btn">
              {l("ປະຕິເສດ", "Reject")}
            </button>
          </form>
        ))}
      {![...m.vendors, ...m.products].some((p) => p.status === "pending") &&
        "—"}
    </>
  );
  function listing(is) {
    return (
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          let data = Object.fromEntries(new FormData(e.target));
          try {
            let img = await compress(data.file);
            delete data.file;
            run(
              is
                ? {
                    ...data,
                    type: "list",
                    img,
                    price: +data.price,
                    stock: +data.stock,
                    cat: +data.cat,
                  }
                : { ...data, type: "join" },
            );
          } catch (e) {
            M(e.message);
          }
        }}
      >
        <h2>{is ? add : project}</h2>
        <input
          required
          maxLength="60"
          name="name"
          placeholder={
            is ? l("ຊື່ສິນຄ້າ", "Product name") : l("ຊື່ໂຄງການ", "Project name")
          }
        />
        <input
          required
          name="detail"
          maxLength="140"
          placeholder={l("ວັດສະດຸ ແລະ ແຫຼ່ງທີ່ມາ", "Materials and origin")}
        />
        {is && (
          <>
            <select name="cat">
              {cats.slice(1, 4).map((a, i) => (
                <option key={a} value={i + 1}>
                  {a}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              required
              name="price"
              placeholder="LAK"
            />
            <input
              type="number"
              required
              min="1"
              name="stock"
              placeholder={l("ຈຳນວນ", "Quantity")}
            />
            <input required name="condition" placeholder={details} />
            <input required name="safety" placeholder={safety} />
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              name="file"
            />
          </>
        )}
        <button className="btn primary" disabled={busy}>
          {submit}
        </button>
      </form>
    );
  }
  function totals(rows) {
    let gross = sum(rows, (x) => x.goods),
      fee = sum(rows, (x) => x.share);
    return (
      <div className="card">
        <h3>
          {l("ຂາຍສິນຄ້າ", "Sales")} · {money(gross)}
        </h3>
        {methods.map((a, i) => (
          <div className="row item" key={a}>
            {a}
            <b>
              {i === 2
                ? sum(rows, (o) => (o.method === 2 ? o.points : 0)) + " pt"
                : money(sum(rows, (o) => (o.method === i ? o.total : 0)))}
            </b>
          </div>
        ))}
        <p>
          {l("ຄ່າສົ່ງ", "Delivery")} · {money(sum(rows, (o) => o.fee))}
        </p>
        <p>
          {l("ຄ່າດຳເນີນການ", "Fee")} 5% · {money(fee)}
        </p>
        <b>
          {l("ຜູ້ຂາຍຮັບສຸດທິ", "Net seller value")} · {money(gross - fee)}
        </b>
      </div>
    );
  }
  const rows = orders.filter(
    (a) => a.stage === 3 && !a.closed && (admin || a.seller === me.id),
  );
  const ledger = (
    <>
      <h2>{account} · Demo</h2>
      <p>{l("ສົ່ງແລ້ວ ລໍຖ້າປິດບັນຊີ", "Delivered · open settlement")}</p>
      {totals(rows)}
      {admin && (
        <form
          className="stack noprint"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              { type: "close", ...Object.fromEntries(new FormData(e.target)) },
              "ledger",
            );
          }}
        >
          <input required name="from" placeholder={l("ຜູ້ມອບ", "Handed by")} />
          <input required name="to" placeholder={l("ຜູ້ຮັບ", "Received by")} />
          <button disabled={!rows.length || busy} className="btn primary">
            {closed}
          </button>
        </form>
      )}
      {m.closes.map((c) => (
        <div key={c.id}>
          <b>
            {c.from} → {c.to} · {date(c.t)}
          </b>
          {totals(orders.filter((a) => a.closed === c.id))}
        </div>
      ))}
      <button className="btn" onClick={() => window.print()}>
        <Printer /> PDF
      </button>
    </>
  );
  const contact = (
    <>
      <h2>{l("ແຈ້ງເຕືອນ / ຕິດຕໍ່", "Alerts / contact")}</h2>
      <button
        className="btn"
        onClick={async () => {
          if (!window.Notification) return M("Notifications unavailable");
          change({
            notify:
              !d.notify &&
              (await Notification.requestPermission()) === "granted",
          });
        }}
      >
        Notifications · {d.notify ? "ON" : "OFF"}
      </button>
      <small>
        {l(
          "ສຳລັບບຣາວເຊີທີ່ຮອງຮັບ ຂະນະເປີດໜ້ານີ້",
          "Supported browsers while app is open",
        )}
      </small>
      <input
        placeholder={l("ຕັ້ງເບີໂຄງການໃນເຄື່ອງ", "Local project phone")}
        type="tel"
        value={hotline}
        onChange={(e) => N(e.target.value)}
      />
      {/^\+?[0-9]{7,15}$/.test(hotline) && (
        <a
          className="btn primary"
          href={"tel:" + hotline}
          onClick={() => change({ phone: hotline })}
        >
          <Phone />
          {l("ໂທດ່ວນ", "Call now")}
        </a>
      )}
    </>
  );
  const body =
    panel === "login" ? (
      sign
    ) : panel === "terms" ? (
      rules
    ) : panel === "contact" ? (
      contact
    ) : panel === "track" ? (
      tracking
    ) : panel === "cart" ? (
      checkout
    ) : panel === "detail" && product ? (
      <>
        {desc(product)}
        {counter(product)}
        {link(basket, "cart")}
      </>
    ) : !actor ? (
      sign
    ) : panel === "join" ? (
      listing(false)
    ) : panel === "list" && (admin || vendor) ? (
      listing(true)
    ) : panel === "review" && admin ? (
      review
    ) : panel === "ledger" && (admin || vendor) ? (
      ledger
    ) : (
      profile
    );
  return {
    landing,
    bar,
    admin,
    vendor,
    gate: server && !actor ? <div className="card stack">{sign}</div> : null,
    profile: (
      <div className="card stack">
        <button className="btn primary" onClick={session}>
          <UserRound />
          {actor ? labels[role] : login} · {demo}
        </button>
        {link(track, "track")}
        {link(basket, "cart")}
      </div>
    ),
    modal: panel ? (
      <div className="overlay shopModal" onClick={() => show("")}>
        <div
          role="dialog"
          className="drawer stack"
          key={panel}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="row">
            <small>{demo}</small>
            <button
              className="icon"
              aria-label="Close"
              onClick={() => show("")}
            >
              <X />
            </button>
          </div>
          {retry && retry.id === me.id && (
            <button className="btn" onClick={() => run(retry.a, retry.next)}>
              ↻ Retry
            </button>
          )}
          {body}
        </div>
      </div>
    ) : null,
  };
}

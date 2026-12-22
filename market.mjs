export const catalog = [
  ["ຖົງຜ້າສາຍຂຽວ", "Forest tote", 45000, 1, "Cotton · 32 × 38 cm"],
  ["ກະຖາງດອກໄມ້", "Speckled planter", 28000, 2, "HDPE · Ø 14 cm"],
  ["ປຶ້ມບັນທຶກ", "Leaf notebook", 18000, 3, "Paper · A5"],
  ["ກະເປົາຜ້າລາຍລາວ", "Lao weave pouch", 36000, 1, "Cotton · 20 × 12 cm"],
  ["ກະຕ່າສານ", "Woven basket", 65000, 2, "PET · Ø 24 cm"],
  ["ຊຸດບັດອວຍພອນ", "Botanical cards", 12000, 3, "Paper · 4 pcs"],
];
export const initial = () => ({
  products: catalog.map(([name, en, price, cat, detail], i) => ({
    id: "p" + i,
    name,
    en,
    price,
    cat,
    detail,
    stock: 12 + i,
    status: "approved",
    owner: "project",
    art: i,
  })),
  vendors: [],
  orders: [],
  closes: [],
  processed: [],
});
export const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
export const bill = (lines, pickup) => {
  let goods = sum(lines, (x) => x.price * x.qty),
    fee = pickup ? 0 : 15000;
  return {
    goods,
    fee,
    total: goods + fee,
    points: Math.ceil((goods + fee) / 100),
    share: Math.round(goods * 0.05),
  };
};
export const allow = (v, msg = "Invalid request") => {
  if (!v) throw Error(msg);
};
const str = (x, n = 140) =>
  typeof x === "string" && x.trim().length > 0 && x.length <= n;
export function apply(state, u, a, credit = 0) {
  const m = structuredClone(state),
    admin = u.role === "admin",
    vendor =
      u.role === "vendor" ||
      m.vendors.some((v) => v.owner === u.id && v.status === "approved"),
    t = Date.now();
  allow(str(a.key, 80) && /^[\w-]+$/.test(a.key));
  if (m.processed.includes(u.id + ":" + a.key)) return m;
  const prod = m.products.find((x) => x.id === a.id),
    v = m.vendors.find((x) => x.owner === a.id);
  switch (a.type) {
    case "join":
      allow(str(a.name) && str(a.detail) && !vendor && !admin);
      allow(
        !m.vendors.some(
          (x) =>
            x.owner === u.id && (x.status !== "rejected" || t - x.t < 86400000),
        ),
        "One request per 24 h",
      );
      m.vendors = m.vendors.filter((x) => x.owner !== u.id);
      m.vendors.push({
        owner: u.id,
        name: a.name,
        detail: a.detail,
        status: "pending",
        t,
      });
      break;
    case "reviewVendor":
      allow(admin && v?.status === "pending", "Forbidden");
      v.status = a.ok ? "approved" : "rejected";
      break;
    case "list":
      allow(!m.products.some((p) => p.id === a.key));
      allow(vendor || admin, "Forbidden");
      allow(
        [a.name, a.detail, a.condition, a.safety].every((x) => str(x)) &&
          Number.isInteger(a.price) &&
          a.price > 0 &&
          a.price <= 1e8 &&
          Number.isInteger(a.stock) &&
          a.stock > 0 &&
          a.stock <= 10000 &&
          [1, 2, 3].includes(a.cat),
      );
      allow(
        !a.img ||
          (str(a.img, 145000) &&
            /^data:image\/webp;base64,[\w+/=]+$/.test(a.img)),
      );
      allow(
        m.products.filter((p) => p.owner === u.id && p.status === "pending")
          .length < 5,
        "5 pending products",
      );
      m.products.unshift({
        id: a.key,
        name: a.name,
        condition: a.condition,
        safety: a.safety,
        price: a.price,
        stock: a.stock,
        detail: a.detail,
        cat: a.cat,
        img: a.img || "",
        owner: u.id,
        status: "pending",
        t,
      });
      break;
    case "review":
      allow(
        admin && prod?.status === "pending" && (!a.ok || a.checked === true),
        "Quality review required",
      );
      prod.status = a.ok ? "approved" : "rejected";
      break;
    case "buy": {
      allow(!m.orders.some((o) => o.id === a.key));
      allow(
        str(a.to) &&
          Array.isArray(a.lines) &&
          a.lines.length &&
          a.lines.length <= 50 &&
          [0, 1, 2].includes(a.pay),
      );
      let lines = a.lines.map(({ id, qty }) => {
        let p = m.products.find((x) => x.id === id && x.status === "approved");
        allow(
          p && Number.isInteger(qty) && qty > 0 && qty <= p.stock,
          "Stock unavailable",
        );
        p.stock -= qty;
        return {
          id,
          qty,
          name: p.name,
          en: p.en,
          owner: p.owner,
          price: p.price,
        };
      });
      allow(
        new Set(lines.map((x) => x.owner)).size === 1,
        "One project per order",
      );
      let b = bill(lines, !!a.pickup);
      allow(a.pay !== 2 || credit >= b.points, "Insufficient points");
      m.orders.unshift({
        id: a.key,
        owner: u.id,
        seller: lines[0].owner,
        lines,
        ...b,
        to: a.to,
        method: a.pay,
        pickup: !!a.pickup,
        stage: 0,
        t,
        updated: t,
      });
      break;
    }
    case "advance": {
      let o = m.orders.find((x) => x.id === a.id);
      allow(
        o &&
          (admin || (vendor && o.seller === u.id)) &&
          o.stage === a.stage &&
          o.stage < 3,
        "Forbidden or stale order",
      );
      o.stage++;
      o.updated = t;
      break;
    }
    case "close": {
      allow(!m.closes.some((c) => c.id === a.key));
      allow(
        admin && str(a.from) && str(a.to) && a.from.trim() !== a.to.trim(),
        "Check handover",
      );
      let rows = m.orders.filter((o) => o.stage === 3 && !o.closed);
      allow(rows.length, "No delivered orders");
      rows.forEach((o) => (o.closed = a.key));
      m.closes.unshift({ from: a.from, to: a.to, t, id: a.key });
      break;
    }
    default:
      throw Error("Unknown action");
  }
  m.processed.push(u.id + ":" + a.key);
  return m;
}
export function scoped(m, u) {
  let admin = u.role === "admin",
    vendor =
      u.role === "vendor" ||
      m.vendors.some((x) => x.owner === u.id && x.status === "approved");
  return {
    ...m,
    processed: [],
    products: m.products.filter(
      (x) => admin || x.owner === u.id || x.status === "approved",
    ),
    orders: m.orders.filter(
      (x) => admin || x.owner === u.id || (vendor && x.seller === u.id),
    ),
    vendors: m.vendors.filter((x) => admin || x.owner === u.id),
    closes: admin ? m.closes : [],
  };
}

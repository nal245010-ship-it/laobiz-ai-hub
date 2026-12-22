# Waste to Wealth · EcoReturn Laos

## ເປີດສາທິດ Offline
ເປີດ index.html ໃນ Chrome. ໃຊ້ຂໍ້ມູນສົມມຸດ. ສຳລັບ static hosting ໃຫ້ອັບໂຫຼດແຕ່ index.html. ຢ່ານຳຖານຂໍ້ມູນ ຫຼື ຂໍ້ມູນລັບຂຶ້ນສາທາລະນະ.

1. ກົດຮູບຄົນ ເລືອກ Demo ຜູ້ໃຊ້. ຄົ້ນຫາ ແລ້ວກົດ + ເພື່ອສັ່ງຊື້. ກະຕ່າໜຶ່ງສຳລັບໂຄງການດຽວ.
2. ເຂົ້າຮູບຄົນ ອອກຈາກລະບົບ ແລ້ວເລືອກ Demo Admin. ເລືອກຕິດຕາມ ແລ້ວກົດປ່ຽນສະຖານະຈົນສົ່ງແລ້ວ. ເຂົ້າບັນຊີການຂາຍ ປ້ອນຜູ້ມອບ ແລະ ຜູ້ຮັບ. ພິມ PDF ໄດ້.
3. Demo ຜູ້ຂາຍ ໃຫ້ສົ່ງສິນຄ້າພ້ອມຮູບ. Demo Admin ກວດຄຸນນະພາບກ່ອນອະນຸມັດ. ຕັ້ງເບີໂທໂຄງການ ແລະ ການແຈ້ງເຕືອນຜ່ານຮູບຄົນ.
4. ການລ້າງ Demo ລຶບທຸກລາຍການທ້ອງຖິ່ນ. ເປີດເທື່ອລະແຖບ. ຂໍ້ມູນອາດບໍ່ຕາມໄປຖ້າປ່ຽນທີ່ຢູ່ໄຟລ໌.

## Server pilot
Node 24 and Python 3. From this directory run npm ci. index.html is already built. Run npm run build after source edits.
Set NEW_PASSWORD to a different random private password of 12+ characters before each account creation. Example for Bash, while server is stopped

    read -rs NEW_PASSWORD
    export NEW_PASSWORD
    node server.mjs create lead@example.org admin
    unset NEW_PASSWORD

Repeat with other emails and roles user and vendor. Then run node server.mjs and visit http://localhost:8787/ for real email/password sign-in. Use the exact origin. The server binds loopback. Use one process and a persistent DB_PATH (default ./eco-data). Only serve through the Node route, never serve this whole folder. For remote pilots use an HTTPS reverse proxy and set ORIGIN to the HTTPS origin without trailing slash. Back up the DB while stopped. Sessions last 1 hour and end when the process stops.

The local QR, old RVM, wallet, ESG, coupons and partner examples remain device demos, even on the server. Devices sharing one browser share those examples. Only marketplace accounts, listings, moderation, fulfillment, closeouts and authenticated point spending use the server. The built-in catalog belongs to project and can be fulfilled by Admin. The shop uses server RBAC and scoped projections of a transaction-locked JSONB row. RLS limits telemetry and ledger reads by account for eco_reader. Only trusted server code writes those tables. Ledger debits represent order commitments, not money received. Cash, transfer, commissions, addresses, rates, warranties, route and ETAs are examples. No payment processing. Notifications require browser permission and a running page. Retry failed submissions from the same tab after reconnecting, before signing out. Demo Sync acknowledges locally unless a simulator webhook or Supabase rvm-demo edge function is configured. Never put secrets into HTML.

For actual device tests set KIOSK_ID=LA-1 and a private random DEVICE_KEY of at least 32 characters on the server. A trusted device POSTs JSON to /telemetry with Authorization Bearer device key and Content-Type application/json. Fields are owner_id (registered email), kiosk_id, idempotency_key (12 to 80 unique alphanumeric characters or hyphen/underscore), material (PET, PET_COLOR, HDPE, AL or PACK), weight_kg (0.005–0.2) and integer fill_pct (0–100). A validated unique event grants 5 server marketplace points. Never call this endpoint from the public simulator. No external device, SMS, push service, bank or recycler is connected.

## Test
Install Python playwright and requests, and Chromium via playwright install chromium or set CHROMIUM to its executable path. Run python3 test.py, python3 more.py, python3 flow.py and python3 server-test.py separately. Server tests use a temporary database and port 8794. This is a pilot for synthetic data, not a production financial system. Review access, privacy, rate limits, offline storage quota, payout verification, and retention before any live deployment.

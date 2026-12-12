# Doom's Desert – Daily Sales Tracker

Phone-friendly sales counter. Open the site, tap **+1** on an item, choose **Online** (default) or **Cash**, and it's saved.
No login: each phone sets its name once, and every add or delete appears in the **Audit log**.

Stack: React + Tailwind (Vite) · Node + Express · MongoDB (Mongoose)

## Setup (first time)
```bash
npm run install:all
# put your MongoDB URL in server/.env  (see server/.env.example)
```

## Run while developing
```bash
npm run dev
```
- On this PC: http://localhost:5173
- On a phone on the same Wi-Fi: http://<this-PC-IP>:5173 (Vite prints the Network URL)

## Run for real use (one server)
```bash
npm run build
npm start
```
Then open http://localhost:5000, or http://<this-PC-IP>:5000 on phones.

## Deploy on Vercel
1. Go to vercel.com, click **Add New → Project**, and import this GitHub repo. Leave the default settings; `vercel.json` handles the build.
2. Under **Environment Variables**, add `MONGODB_URI` with your MongoDB connection string.
3. Click **Deploy**.
4. In MongoDB Atlas, open **Network Access** and allow `0.0.0.0/0`. Vercel's IP addresses change, so Atlas must accept connections from anywhere.

How it works on Vercel: the React app is served as static files from `client/dist`, and `api/index.js` runs the Express app as a serverless function for every `/api/*` request.

## Changing prices or items
Edit `server/src/menu.js`; the server always uses these prices.
Past sales keep the price they were sold at.

## Tabs
- **Menu**: +1 buttons and how many of each item were sold today
- **Dashboard**: total, cash and online for any day, totals per item, all entries (with delete)
- **Audit log**: who added or deleted what and when; tap an entry for device ID, IP and browser

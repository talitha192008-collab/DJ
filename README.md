# DJ Party Mixer

Computer par: `npm start`, phir http://localhost:3000

Online:
1. GitHub par PRIVATE repository banao aur saari files daalo (.github folder bhi).
2. render.com par New > Web Service, repository chuno. Start command: `npm start`
3. Render > Settings > Deploy Hook copy karo. Auto-Deploy band kar do.
4. GitHub > Settings > Secrets and variables > Actions: naya secret `RENDER_DEPLOY_HOOK`, value = copy kiya link.

Zaroori: data ke liye Render par disk lagao aur `DATA_FILE` = disk ka path + /data.json set karo, warna restart par payments mit sakte hain.
Approve karne se pehle apne UPI app mein paisa aur UTR milao.

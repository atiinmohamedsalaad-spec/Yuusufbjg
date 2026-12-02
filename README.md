# YUUSUF AI — Gemini Chat Website

Website responsive ah oo Af-Soomaali ku shaqayn kara, kuna xiran Google Gemini iyadoo API key-ga lagu hayo server-ka.

## Faylasha
- `public/index.html` — muuqaalka iyo chat-ka website-ka.
- `server.js` — server-ka Node.js iyo isku xirka Gemini.
- `package.json` — dependencies iyo amarka bilowga.
- `.env.example` — tusaalaha environment variables (ha gelin key dhab ah).

## Ku daabac Render (telefoon ama computer)
1. GitHub repository-ga geli dhammaan faylasha iyo folder-ka `public` (geli `index.html` gudaha `public`).
2. Render → New → Web Service → ku xiro repository-ga.
3. Runtime: Node.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Environment → Add Environment Variable:
   - Key: `GEMINI_API_KEY`
   - Value: Gemini API key-gaaga
   - Key: `GEMINI_MODEL`
   - Value: `gemini-2.5-flash`
7. Save, kadib Deploy.

Ha gelin API key-ga GitHub, `index.html`, sawir, ama chat. Haddii key hore loo geliyey repository dadweyne, ka tirtir/ka revoke Google AI Studio oo samee mid cusub.

## Tijaabi
Marka la deploy gareeyo, fur `https://YOUR-SERVICE.onrender.com/api/health`. Waa inuu muujiyo `ok: true` iyo `configured: true` marka key-ga la geliyo.

## Ogaansho
- Chat history waxa lagu kaydiyaa browser-ka isticmaalaha (localStorage), ma jiro account/cloud sync.
- Qorshaha bilaashka ah ee hosting-ku wuxuu yeelan karaa hurdo/soo-kac ama xad adeeg; taas ma aha cilad code.
- `GEMINI_API_KEY` waa in lagu daraa hosting dashboard-ka, ma aha GitHub.

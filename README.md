# Plantduino app

Run `npm start` with plantduino-server running on `localhost:8080`. The development server proxies `/api` requests to it; change `proxy.conf.json` if the server runs elsewhere.

Production builds use the relative `/api` URL by default. Serve the app behind a reverse proxy that forwards `/api` to plantduino-server, or set `apiUrl` in `src/environments/environment.prod.ts` to a reachable server URL before building. A different origin requires CORS to be configured on the server. On a device, do not use `localhost` for a server running on your computer.

// The live demo's networking: meet whoever else typed the same room name, then talk to them
// directly over WebRTC. Public WebTorrent trackers (the WebSocket kind) do the introducing: we
// "announce" a fake torrent whose info hash is the SHA-1 of the room name, with a few WebRTC offers
// attached; the tracker passes each offer to someone else in the room and carries their answer back.
//
//   const room = await openRoom('my-room', { trackers, on })
//   room.broadcast({ ... })   // any JSON value, to everyone connected
//   room.close()
//
// `on` is an object of optional callbacks:
//   tracker(url, status, count)  status: 'connecting' | 'open' | 'down'; count once the tracker says
//   join(peer) · leave(peer) · data(peer, value) · note(text) for the "under the hood" log

const STUN = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
const OFFERS = 3; // offers per announce: how many people one announce can reach
const REANNOUNCE_MS = 40_000;
const STALE_OFFER_MS = 50_000;
const GATHER_MS = 2500; // longest we wait for the browser to list its addresses
const RETRY_MS = 20_000;

const CHARS = '0123456789abcdefghijklmnopqrstuvwxyz';
const token = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => CHARS[x % CHARS.length]).join('');

/** Trackers speak in 20-byte ids written as "binary strings": one character per byte */
async function roomHash(name) {
	const bytes = new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(name)));
	let out = '';
	for (const b of bytes) out += String.fromCharCode(b);
	return out;
}

/** The browser's description, once it has found its addresses (or after GATHER_MS) */
function described(pc) {
	return new Promise((resolve) => {
		const finish = () => resolve(pc.localDescription);
		if (pc.iceGatheringState === 'complete') return finish();
		const timer = setTimeout(finish, GATHER_MS);
		pc.addEventListener('icecandidate', (e) => {
			if (e.candidate) return;
			clearTimeout(timer);
			finish();
		});
	});
}

const short = (url) => new URL(url.replace(/^wss:/, 'https:')).hostname;

export async function openRoom(name, { trackers, on = {} }) {
	const hash = await roomHash(name);
	const me = '-DM0100-' + token(12);
	const note = (text) => on.note?.(text);

	const connected = new Map(); // peer id -> { pc, channel }
	const waiting = new Map(); // offer id -> { pc, channel, at }
	const sockets = new Set();
	let closed = false;

	/** A data channel opened: this peer is in, unless we already have a line to them */
	function adopt(peer, pc, channel) {
		channel.addEventListener('open', () => {
			if (closed || connected.has(peer)) return pc.close();
			connected.set(peer, { pc, channel });
			note(`direct line open to ${peer.slice(-6)}`);
			on.join?.(peer);
		});
		channel.addEventListener('message', (e) => {
			try {
				on.data?.(peer, JSON.parse(e.data));
			} catch {
				/* not ours: ignore */
			}
		});
		const drop = () => {
			if (connected.get(peer)?.channel !== channel) return;
			connected.delete(peer);
			note(`line to ${peer.slice(-6)} closed`);
			on.leave?.(peer);
		};
		channel.addEventListener('close', drop);
		pc.addEventListener('connectionstatechange', () => {
			if (pc.connectionState === 'failed' || pc.connectionState === 'closed') drop();
		});
	}

	async function freshOffer() {
		const pc = new RTCPeerConnection({ iceServers: STUN });
		const channel = pc.createDataChannel('demo');
		await pc.setLocalDescription(await pc.createOffer());
		const description = await described(pc);
		const id = token(20);
		waiting.set(id, { pc, channel, at: Date.now() });
		return { offer_id: id, offer: { type: description.type, sdp: description.sdp } };
	}

	async function announce(ws, event) {
		if (closed || ws.readyState !== WebSocket.OPEN) return;
		const offers = await Promise.all(Array.from({ length: OFFERS }, freshOffer));
		if (ws.readyState !== WebSocket.OPEN) return;
		const message = { action: 'announce', info_hash: hash, peer_id: me, numwant: OFFERS, uploaded: 0, downloaded: 0, left: 0, offers };
		if (event) message.event = event;
		ws.send(JSON.stringify(message));
		note(`${short(ws.url)}: announced with ${OFFERS} offers`);
	}

	async function heard(ws, msg) {
		if (msg.info_hash !== hash) return;
		if (msg['failure reason']) return note(`${short(ws.url)}: ${msg['failure reason']}`);
		if ('complete' in msg || 'incomplete' in msg) on.tracker?.(ws.url, 'open', (msg.complete || 0) + (msg.incomplete || 0));
		const from = msg.peer_id;
		if (!from || from === me) return;

		if (msg.offer && !connected.has(from)) {
			// Someone's offer: write an answer and send it back through the tracker
			const pc = new RTCPeerConnection({ iceServers: STUN });
			pc.addEventListener('datachannel', (e) => adopt(from, pc, e.channel));
			await pc.setRemoteDescription(msg.offer);
			await pc.setLocalDescription(await pc.createAnswer());
			const description = await described(pc);
			if (ws.readyState !== WebSocket.OPEN) return pc.close();
			ws.send(
				JSON.stringify({
					action: 'announce',
					info_hash: hash,
					peer_id: me,
					to_peer_id: from,
					offer_id: msg.offer_id,
					answer: { type: description.type, sdp: description.sdp }
				})
			);
			note(`got an offer from ${from.slice(-6)}, sent an answer`);
		}

		if (msg.answer) {
			// The answer to one of our offers: that line can open now
			const mine = waiting.get(msg.offer_id);
			if (!mine) return;
			waiting.delete(msg.offer_id);
			if (connected.has(from)) return mine.pc.close();
			adopt(from, mine.pc, mine.channel);
			await mine.pc.setRemoteDescription(msg.answer);
			note(`got an answer from ${from.slice(-6)}`);
		}
	}

	function dial(url) {
		if (closed) return;
		on.tracker?.(url, 'connecting');
		let ws;
		try {
			ws = new WebSocket(url);
		} catch {
			return on.tracker?.(url, 'down');
		}
		sockets.add(ws);
		ws.addEventListener('open', () => {
			note(`${short(url)}: connected`);
			announce(ws, 'started');
		});
		ws.addEventListener('message', (e) => {
			let msg;
			try {
				msg = JSON.parse(e.data);
			} catch {
				return;
			}
			heard(ws, msg).catch((err) => note(`${short(url)}: ${err.message}`));
		});
		ws.addEventListener('close', () => {
			sockets.delete(ws);
			on.tracker?.(url, 'down');
			if (!closed) setTimeout(() => dial(url), RETRY_MS);
		});
	}

	trackers.forEach(dial);

	const tick = setInterval(() => {
		for (const [id, o] of waiting)
			if (Date.now() - o.at > STALE_OFFER_MS) {
				o.pc.close();
				waiting.delete(id);
			}
		for (const ws of sockets) announce(ws);
	}, REANNOUNCE_MS);

	return {
		id: me,
		broadcast(value) {
			const text = JSON.stringify(value);
			for (const { channel } of connected.values()) if (channel.readyState === 'open') channel.send(text);
		},
		/** To one peer only */
		tell(peer, value) {
			const channel = connected.get(peer)?.channel;
			if (channel?.readyState === 'open') channel.send(JSON.stringify(value));
		},
		close() {
			if (closed) return;
			closed = true;
			clearInterval(tick);
			const bye = JSON.stringify({ action: 'announce', info_hash: hash, peer_id: me, numwant: 0, uploaded: 0, downloaded: 0, left: 0, event: 'stopped', offers: [] });
			for (const ws of sockets) {
				if (ws.readyState === WebSocket.OPEN) ws.send(bye);
				ws.close();
			}
			sockets.clear();
			for (const { pc } of waiting.values()) pc.close();
			waiting.clear();
			for (const { pc } of connected.values()) pc.close();
			connected.clear();
		}
	};
}

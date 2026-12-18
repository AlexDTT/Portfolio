---
title: Homelab
date: 2026-12-18
updated: 2026-12-18
summary: My home server: what runs on it, how it's locked down and what broke along the way.
sprite: server
tags: homelab, linux, docker, self-hosting, security
---

I had an old laptop sitting around that couldn't do much anymore. At some point even running a browser was heavy work for it, so I gave it a new life in a job that doesn't need one. I also didn't like the idea of paying for a lot of services like Google Drive, Google Photos and streaming platforms. I wanted control over my own stuff.

This is my home server's page. It changes when the server does. The setup below is how it is now. The log at the bottom says what changed and when.

## The setup now

- **Hardware:** an HP Compaq Presario CQ61 laptop from 2009, with a dual-core Pentium T4300, 3 GB of RAM (most phones today have more) and a 224 GB SSD.
- **System:** Ubuntu Server, with `unattended-upgrades` installing the security updates.
- **Services**, each in Docker with its own `compose.yaml`:
  - **Jellyfin** 10.10.7, for the shows I watch on the living-room TV
  - **Uptime Kuma**, so I know when something goes down
  - **Homepage**, a dashboard for all of it
- **Security:** a `ufw` firewall that only lets in my home network. SSH takes keys only. Remote access goes through Tailscale, so nothing on the server is reachable from the internet.

## How it started

The goal was simple: watch One Piece on the living-room TV with Japanese audio and English subtitles. It took a couple of weeks of evenings, one downgrade, two shell scripts and a lot of `docker logs | grep`. This is how the first version came together.

### The hardware

The specs are up top. The SSD was a later upgrade. It's not a lot. Every decision after this one was shaped by that.

I installed Ubuntu Server on it and immediately hit the first boss.

### Boss #1: the Wi-Fi

The laptop sits wherever there's a free socket, which means Wi-Fi, which means the Atheros card had to work. It didn't. `rfkill list` said the radio was blocked. `rfkill unblock all` didn't care. I spent a while reloading the `ath9k` driver and eyeing HP's `hp_wmi` module, which likes to hold on to the wireless kill switch. Eventually the interface came up and `netplan` took over. Then I installed OpenSSH so I would never have to sit in front of that keyboard again.

### Plex, briefly

The first media server was Plex. I set up the library folders, copied over the first season with `rsync` and started testing what the TV and the PS4 could actually play.

That's where I learned I'd be living in `tcpdump` for a while. I sniffed the PS4 talking to Plex and watched DLNA discovery traffic. At one point I ended up debugging Plex's TLS certificate with `openssl s_client`. It worked, mostly. But Plex felt like more than I needed. It's great if you want things to just work. I wanted to see why they didn't.

### Teaching a laptop to be a server

Laptops want to sleep. Servers shouldn't. Closing the lid was enough to take everything offline, so:

```bash
sudo systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target
```

The lid can be closed now. The laptop doesn't notice.

### Docker and Jellyfin

Next came Docker, with one folder per service under `/opt/docker` and a `compose.yaml` in each. The first real container was **Uptime Kuma**, so I'd know when something died. Then **Homepage**, a dashboard to tie it all together.

Plex got purged and replaced with **Jellyfin**, which is open source and much easier to take apart. Even installing it was a small adventure: the install script ran out of space in `/tmp`, because on a machine with 3 GB of RAM, `/tmp` is not very big. So I lent most of the machine's RAM to `/tmp` for one install.

### Locking it down

Before putting anything else on it, I closed the doors:

- **Firewall (`ufw`):** deny everything incoming by default. The services are only allowed from my home network.
- **SSH:** keys only, no passwords, no root login.
- **Remote access:** Tailscale, instead of opening ports on the router. Nothing on this server is reachable from the internet. I checked the router to make sure.
- **Updates:** `unattended-upgrades` handles security patches.

The safest port is the one you never open.

One fun side effect: with the firewall up, Uptime Kuma and Homepage couldn't reach Jellyfin anymore, because containers talk to the host from Docker's own internal networks. Two extra firewall rules later, the dashboard was green again.

### Boss #2: a CPU from 2008

Jellyfin installed fine. Then it crashed the moment it tried to play something.

`coredumpctl` and a look at `lscpu` flags pointed at the CPU. The T4300 is missing instruction-set extensions that newer software quietly assumes every x86 CPU has. The current Jellyfin release was one of those programs. Software from 2026 expects a CPU from this decade. Fair.

The fix was going back in time. I backed up the new install and went hunting through Jellyfin's release archives and mirrors for an older build. I ended up running **Jellyfin 10.10.7 in Docker**, with host networking so the TV could discover it over DLNA. It took a few wipe-the-config-and-retry rounds before it came up cleanly, but it has been running ever since.

### Boss #3: the TV

The final boss was the living-room TV, a Hisense running VIDAA. The normal way to watch would be the Jellyfin app, but the TV doesn't have one. I couldn't find a way to install it either. What the TV does speak is DLNA, so Jellyfin streams to it that way instead. What it would *not* do over DLNA was show the subtitles. One Piece without subtitles is a lot of shouting I can't follow. For over a thousand episodes.

It took five rounds:

1. **No device profile.** Jellyfin didn't recognise the TV, so I made a custom "Hisense VIDAA" DLNA profile, first starting from the LG one, then from the default, tweaking the subtitle settings each time.
2. **Test files and a lot of logs.** I made short test episodes and a separate test library, then tailed Jellyfin's logs to see what it decided for each one: direct play, direct stream or transcode.
3. **The culprit.** When Jellyfin prepared the stream for the TV, its `ffmpeg` command included `-map -0:s`, which means "drop every subtitle track". The TV was never the problem. Jellyfin was throwing the subtitles away before the TV ever saw them. So I put a wrapper in front of `ffmpeg`. Jellyfin calls the wrapper, the wrapper rewrites that one argument and keeps the English subtitles:

   ```bash
   # Jellyfin calls this instead of ffmpeg
   for ((i=0; i<${#args[@]}; i++)); do
     if [[ "${args[$i]}" == "-map" && "${args[$((i+1))]}" == "-0:s" ]]; then
       args[$((i+1))]="0:2"   # keep the English subtitle stream
     fi
   done
   exec "$REAL_FFMPEG" "${args[@]}" ...
   ```

   I spent a while unsure whether Jellyfin was even calling the wrapper, until I made it write a line to a log file every time it ran. Printing to a log file: still the best debugger.

4. **Fixing it at the source.** Patching `ffmpeg`'s arguments on the fly works, but it's fragile. So I wrote a script that walks the whole library and uses `ffprobe` to find the Japanese audio and the English subtitles in each episode. Then it remuxes the file down to just those, with the subtitles converted to SRT and marked as default. Nothing gets re-encoded, so it's fast even on this CPU:

   ```bash
   ffmpeg -i "$file" \
     -map 0:v:0 -map 0:"$jpn_audio" -map 0:"$eng_sub" \
     -c:v copy -c:a copy -c:s srt \
     -disposition:a:0 default -disposition:s:0 default \
     "$tmp" && mv "$tmp" "$file"
   ```

5. **Seeking.** With subtitles working, skipping forward on the TV didn't. A few `curl` requests with byte ranges and DLNA's `TimeSeekRange` header later, the answer was one flag in the TV profile: `IgnoreTranscodeByteRangeRequests`, set to `false`.

After that, One Piece played on the TV with Japanese audio, English subtitles and a working seek bar. Peak homelab.

### A leftover

Coming back to it a month later, I found that the original Jellyfin install had been switched back on at some point. Every boot, it tried to start, found the Docker version already using its port and failed. Then it just sat there holding about 200 MB of RAM, like a ghost that keeps showing up for a job it lost. On a 3 GB machine that adds up. It's disabled now.

## What I've learned so far

- Old hardware is fine, but check what the software you want actually needs from the CPU.
- `docker logs <container> | grep` is most of the job.
- When a client won't do what you want, sometimes it's easier to fix the files than the server.
- Write down what you did.

## Tools

I used AI tools along the way, mostly to read logs faster, figure out what to `grep` for next and help write the code I needed. The debugging, the dead ends and deciding when to give up on Plex were still mine.

## What's next

There's a lot I still want to set up:

- **AdGuard Home**, to block ads and trackers for every device in the house.
- **nginx** as a reverse proxy in front of the services.
- **Immich**, to replace Google Photos. Its smart features, like recognising faces and objects, may not run on hardware this old.
- Eventually, **a better server**, so I have more room to play with it.

## Log

- **18 Dec 2026:** first version of this page.
- **6 Dec 2026:** found the old Jellyfin install switched back on and turned it off for good. Checked the router: no open ports and nothing exposed.
- **Early Oct 2026:** the laptop became a server. The whole story is above.

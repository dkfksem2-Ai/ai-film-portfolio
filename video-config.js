window.PORTFOLIO_VIDEO_URLS = {
  memory: { youtube: "GIKLVsdMQig" },
  tumgo:  { youtube: "dZDJ5g2Nf7o" },
  reel:   { youtube: "TNNZWtf6qZk" },
  team: "assets/team/bisanggu-final-1080p.mp4"
};

;(() => {
  "use strict";

  let apiPromise;

  function loadYouTube() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;

    apiPromise = new Promise((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      const script = document.createElement("script");
      let finished = false;

      const finish = (error) => {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);

        if (window.onYouTubeIframeAPIReady === ready) {
          window.onYouTubeIframeAPIReady = previous;
        }

        if (error) {
          script.remove();
          apiPromise = undefined;
          reject(error);
        } else {
          resolve(window.YT);
        }
      };

      function ready() {
        try {
          if (typeof previous === "function") previous();
        } finally {
          finish(window.YT?.Player ? null : new Error("YT unavailable"));
        }
      }

      const timeout = setTimeout(
        () => finish(new Error("YouTube API timeout")),
        15000
      );

      window.onYouTubeIframeAPIReady = ready;
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => finish(new Error("YouTube API unavailable"));
      document.head.append(script);
    });

    return apiPromise;
  }

  function create(native) {
    const events = new EventTarget();
    const host = document.createElement("div");
    const cover = document.createElement("button");
    const caption = document.createElement("span");

    const screening = native.id === "screen-video";

    host.style.cssText = screening
      ? "position:absolute;inset:0;width:100%;height:100%;background:#000"
      : "position:relative;width:100%;aspect-ratio:16/9;background:#000";

    if (native.closest(".story-reel")) {
      host.style.maxHeight = "65svh";
    }

    cover.type = "button";
    cover.style.cssText = [
      "position:absolute", "inset:0", "width:100%", "height:100%",
      "border:0", "padding:0", "cursor:pointer",
      "background-color:#000", "background-position:center",
      "background-size:contain", "background-repeat:no-repeat",
      "color:#fff", "z-index:1"
    ].join(";");

    caption.style.cssText = [
      "display:inline-block", "padding:15px 28px",
      "border-radius:999px", "background:rgba(0,0,0,.78)",
      "border:1px solid rgba(255,255,255,.35)",
      "color:#fff", "font:600 18px sans-serif"
    ].join(";");

    cover.append(caption);
    host.append(cover);
    native.after(host);
    host.style.display = "none";

    let mode = "empty";
    let player = null;
    let frame = null;
    let ready = false;
    let wanted = false;
    let playing = false;
    let ended = false;
    let started = false;
    let target = null;
    let lastTime = 0;
    let duration = 0;
    let timer = 0;
    let serial = 0;
    let watchdog = 0;
    let nativeEvents = null;
    let errorText = "";
    let loadTimer = 0;
    let outside = "";
    let slow = false;

    function clock(sec) {
      const s = Math.floor(sec);
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }

    // 누르기 전에는 재생하지 않고 이 버튼에서 멈춘다
    function idleLabel() {
      return target !== null && target >= 1
        ? `▶ ${clock(target)}부터 재생`
        : "▶ 재생";
    }

    function emit(type) {
      events.dispatchEvent(new Event(type));
    }

    function stopClock() {
      clearInterval(timer);
      timer = 0;
    }

    function tick() {
      if (!ready || !player) return;
      const t = player.getCurrentTime();
      const d = player.getDuration();

      if (Number.isFinite(t)) lastTime = t;
      if (Number.isFinite(d) && d > 0) duration = d;

      emit("timeupdate");
    }

    function showCover(text, enabled = true) {
      if (frame) frame.style.visibility = "hidden";

      cover.style.display = "block";
      cover.disabled = !enabled;
      cover.style.cursor = enabled ? "pointer" : "default";
      cover.style.backgroundImage = native.poster
        ? `url(${JSON.stringify(native.poster)})`
        : "none";

      caption.textContent = text;
      cover.setAttribute("aria-label", text);
    }

    function showPlayer() {
      cover.style.display = "none";
      if (frame) frame.style.visibility = "visible";
      if (mode === "native") host.style.display = "none";
    }

    function announcePlay() {
      emit("play");
      document.dispatchEvent(new Event("portfolio-film-play"));

      if (window.parent !== window) {
        try {
          window.parent.document.dispatchEvent(
            new Event("portfolio-film-play")
          );
        } catch (_) {}
      }
    }

    function fail(text) {
      stopClock();
      clearTimeout(watchdog);
      wanted = playing = false;
      errorText = text;

      if (mode === "youtube" || (mode === "native" && screening)) {
        host.style.display = "block";
        if (outside) showCover(mode === "youtube" ? "유튜브에서 보기 ↗" : "새 창에서 열기 ↗");
        else showCover(text, false);
      }

      emit("error");
    }

    function release() {
      serial++;
      stopClock();
      clearTimeout(watchdog);
      clearTimeout(loadTimer);
      nativeEvents?.abort();
      nativeEvents = null;

      if (player) {
        try { player.destroy(); } catch (_) {}
      }

      player = null;
      frame = null;
      ready = wanted = playing = ended = started = false;
      target = null;
      lastTime = duration = 0;
      errorText = "";

      native.pause();
      native.removeAttribute("src");
      native.load();
      native.hidden = true;
      native.style.display = "none";

      host.replaceChildren(cover);
      host.style.display = "none";
      mode = "empty";
    }

    function applyTarget() {
      if (target === null) return;

      const d = media.duration;
      const t = Math.max(
        0,
        d > 0 ? Math.min(target, Math.max(0, d - 0.05)) : target
      );

      if (mode === "youtube") {
        if (!ready) return;
        // 아직 한 번도 안 눌렀으면 위치만 기억하고 버튼에 시간 표시
        if (!started && !wanted) {
          if (cover.style.display !== "none" && !errorText) {
            showCover(idleLabel());
          }
          return;
        }
        player.seekTo(t, true);
      } else if (mode === "native") {
        if (native.readyState < 1) return;
        native.currentTime = t;
      } else {
        return;
      }

      lastTime = t;
      target = null;
      emit("timeupdate");
    }

    function startYouTube() {
      if (!ready || !wanted) return;

      if (ended && target === null) target = 0;
      ended = false;

      applyTarget();
      player.unMute();
      player.playVideo();

      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        if (wanted && !playing) {
          showCover("▶ 재생");
        }
      }, 3500);
    }

    function connect(source) {
      release();
      outside = "";

      const token = serial;
      const id = typeof source?.youtube === "string"
        ? source.youtube.trim() : "";

      if (typeof source === "string" && source.trim()) {
        mode = "native";
        nativeEvents = new AbortController();

        const on = (name, fn) => {
          native.addEventListener(name, fn, {
            signal: nativeEvents.signal
          });
        };

        // 파일이 안 열릴 때 갈 길: 같은 영상을 새 창에서
        outside = new URL(source, document.baseURI).href;
        native.hidden = false;
        native.style.display = "";
        native.preload = "metadata";

        const armNative = () => {
          clearTimeout(loadTimer);
          if (screening && !started && !errorText) {
            showCover(idleLabel());
          }
        };

        if (screening) {
          host.style.display = "block";
          showCover("영상을 불러오는 중입니다");
          // 휴대폰처럼 미리 불러오지 않는 브라우저에서도 버튼이 뜨게
          loadTimer = setTimeout(armNative, 2500);
        }

        on("loadedmetadata", () => {
          applyTarget();
          armNative();
          emit("loadedmetadata");
        });

        on("loadeddata", () => emit("loadeddata"));
        on("timeupdate", () => emit("timeupdate"));
        on("play", () => {
          started = true;
          clearTimeout(loadTimer);
          showPlayer();
          announcePlay();
        });
        on("pause", () => emit("pause"));
        on("ended", () => emit("ended"));

        on("error", () => {
          fail("영상을 재생할 수 없습니다");
        });

        native.src = source;
        native.load();
        return true;
      }

      host.style.display = "block";

      if (!id) {
        showCover("영상 준비 중입니다", false);
        return false;
      }

      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        showCover("영상 ID를 확인해 주세요", false);
        return false;
      }

      mode = "youtube";
      outside = "https://www.youtube.com/watch?v=" + id;
      if (location.protocol === "file:") {
        errorText = "유튜브에서 봅니다";
        showCover("유튜브에서 보기 ↗");
        return true;
      }
      showCover("영상을 불러오는 중입니다", false);
      // 회사망처럼 유튜브가 대답하지 않는 곳에서는 4초 뒤에 바로 갈 길을 연다. 늦게라도 열리면 ▶ 재생으로 돌아온다
      slow = false;
      loadTimer = setTimeout(() => {
        if (token !== serial || ready || errorText) return;
        slow = true;
        showCover("유튜브에서 보기 ↗");
      }, 4000);

      const mount = document.createElement("div");
      host.prepend(mount);

      loadYouTube().then(YT => {
        if (token !== serial) return;

        player = new YT.Player(mount, {
          width: "100%",
          height: "100%",
          videoId: id,

          playerVars: {
            autoplay: 0,
            controls: 1,
            playsinline: 1,
            rel: 0,
            ...(location.protocol.startsWith("http")
              ? { origin: location.origin }
              : {})
          },

          events: {
            onReady(event) {
              if (token !== serial) return;

              player = event.target;
              ready = true;
              slow = false;
              clearTimeout(loadTimer);
              frame = player.getIframe();

              frame.style.cssText =
                "position:absolute;inset:0;width:100%;height:100%;" +
                "border:0;visibility:hidden";

              frame.title =
                native.getAttribute("aria-label") || "작품 영상";

              duration = player.getDuration() || 0;

              emit("loadedmetadata");
              emit("loadeddata");

              if (wanted) startYouTube();
              else showCover(idleLabel());
            },

            onStateChange(event) {
              if (token !== serial || !ready) return;

              const state = event.data;

              if (state === YT.PlayerState.PLAYING) {
                if (!wanted && !playing && cover.style.display !== "none") {
                  player.pauseVideo();
                  return;
                }

                wanted = playing = started = true;
                ended = false;

                clearTimeout(watchdog);
                showPlayer();
                tick();
                stopClock();
                timer = setInterval(tick, 200);
                announcePlay();

              } else if (state === YT.PlayerState.PAUSED) {
                clearTimeout(watchdog);
                stopClock();
                tick();
                wanted = playing = false;
                showCover("▶ 이어보기");
                emit("pause");

              } else if (state === YT.PlayerState.ENDED) {
                clearTimeout(watchdog);
                stopClock();
                tick();
                wanted = playing = false;
                ended = true;
                showCover("▶ 다시 보기");
                emit("ended");
              }
            },

            onAutoplayBlocked() {
              if (token !== serial) return;

              wanted = playing = false;
              clearTimeout(watchdog);
              showCover(idleLabel());
            },

            onError(event) {
              if (token !== serial) return;

              fail(`영상을 재생할 수 없습니다 (오류 ${event.data})`);
            }
          }
        });

        frame = player.getIframe();
        frame.style.visibility = "hidden";

      }).catch(() => {
        if (token === serial) {
          fail("유튜브 영상을 불러올 수 없습니다");
        }
      });

      return true;
    }

    const media = {
      connect,
      destroy: release,

      addEventListener(...args) {
        events.addEventListener(...args);
      },

      removeEventListener(...args) {
        events.removeEventListener(...args);
      },

      get available() {
        return mode !== "empty";
      },

      get isNative() {
        return mode === "native";
      },

      get errorText() {
        return errorText;
      },

      get poster() {
        return native.poster;
      },

      set poster(value) {
        native.poster = value;
      },

      get currentTime() {
        if (target !== null) return target;
        return mode === "native" ? native.currentTime : lastTime;
      },

      set currentTime(value) {
        if (!Number.isFinite(value) || mode === "empty") return;
        target = Math.max(0, value);
        ended = false;
        applyTarget();
      },

      get duration() {
        return mode === "native"
          ? (native.duration || 0)
          : duration;
      },

      get paused() {
        return mode === "native" ? native.paused : !playing;
      },

      get ended() {
        return mode === "native" ? native.ended : ended;
      },

      play() {
        if (mode === "native") {
          native.muted = false;
          return native.play();
        }

        if (mode === "youtube" && !errorText) {
          wanted = true;
          startYouTube();
        }

        return Promise.resolve();
      },

      pause() {
        wanted = playing = false;
        stopClock();
        clearTimeout(watchdog);

        if (mode === "native") {
          native.pause();
        } else if (mode === "youtube") {
          if (ready && !ended) {
            tick();
            player.pauseVideo();
          }

          if (!errorText) {
            showCover(ended ? "▶ 다시 보기" : "▶ 이어보기");
          }
        }
      }
    };

    cover.addEventListener("click", () => {
      if ((errorText || slow) && outside) {
        const t = Math.floor(target || 0);
        window.open(outside + (t > 0 ? (mode === "youtube" ? "&t=" + t + "s" : "#t=" + t) : ""), "_blank", "noopener");
        return;
      }
      media.play().catch(() => {});
    });

    return media;
  }

  window.PortfolioVideo = { create };
})();

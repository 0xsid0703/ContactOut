(async () => {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;bottom:18px;right:18px;z-index:2147483647";
  const root = host.attachShadow({mode:"closed"});
  root.innerHTML = '<style>section{font:14px system-ui;background:#142739;color:white;border-radius:14px;padding:16px;width:280px;box-shadow:0 5px 25px #0003}p{margin:9px 0;color:#d4e5f4}button{padding:8px;border:0;border-radius:6px;background:#98ebcd;color:#10283a;cursor:pointer;margin:8px 6px 0 0}button:disabled{opacity:.5}small{display:block}</style><section><b>ContactOut Export</b><p></p><small></small><label><input type="checkbox"> Reveal emails (may use credits)</label><br><button>Start</button><button>Stop</button><button>Save result.txt</button></section>';
  document.documentElement.append(host);
  root.querySelector("b").textContent += " v" + chrome.runtime.getManifest().version;
  const [start,stop,download] = root.querySelectorAll("button");
  const reveal = root.querySelector("input");
  const say = text => root.querySelector("p").textContent = text;
  const search = () => location.pathname.startsWith("/dashboard/search");
  const lastPage = 100;
  const current = () => Number(new URL(location.href).searchParams.get("page") || 1);
  function samePage(target) {
    if (!target || !search()) return false;
    function normalize(value) {
      const url = new URL(value);
      url.searchParams.sort();
      return url.pathname.replace(/\/$/, "") + "?" + url.searchParams;
    }
    return normalize(target) === normalize(location.href);
  }
  const buttonSelector = 'button.reveal-btn[aria-label="reveal"]';
  const nameSelector = "span.inline-block.text-base.font-semibold.truncate";
  function collect(list) {
    for (const card of list.children) {
      const name = card.querySelector(nameSelector)?.textContent.replace(/\s+/g, " ").trim();
      for (const email of card.innerText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []) {
        const key = email.toLowerCase();
        if (typeof state.rows[key] !== "string" || state.rows[key] === "Unknown")
          state.rows[key] = name || "Unknown";
      }
    }
    render();
  }
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const listSelector = "div.max-sm\\:pt-0.min-md\\:overflow-y-auto.overflow-x-hidden";
  let state = await chrome.runtime.sendMessage({}) || {rows:{},seen:[]};
  let busy = false;
  reveal.checked = !!state.reveal;
  function render() {
    start.disabled = busy || !search() || current() > lastPage;
    stop.disabled = !busy;
    reveal.disabled = busy;
    const n = Object.keys(state.rows).length;
    download.disabled = !n;
    root.querySelector("small").textContent = n + " unique emails" +
      (state.skipped ? " | " + state.skipped + " timed out" : "");
  }
  async function save() {
    if (!await chrome.runtime.sendMessage({save:state})) throw Error("Storage full. Save your results now.");
  }
  function check() {
    if (!samePage(state.next)) throw Error("Stopped.");
  }
  async function run() {
    busy = true;
    render();
    try {
      if(current() > lastPage) throw Error("Page limit reached.");
      say("Reading page " + current() + " of " + lastPage + "...");
      let list;
      for(let i=0;i<40;i++){
        check();
        list = document.querySelector(listSelector);
        if(list?.querySelector(nameSelector)) break;
        await wait(500);
      }
      check();
      if(!list?.children.length) throw Error("No results detected. Check the last page.");
      let count = -1;
      for(let i=0;i<20 && count!==list.children.length;i++){
        check();
        count = list.children.length;
        list.scrollTop = list.scrollHeight;
        await wait(800);
      }
      check();
      const cards = [...list.children];
      const names = cards.map(c=>c.querySelector(nameSelector)?.textContent.trim());
      const key = names.join("|");
      if(!names.some(Boolean)) throw Error("Cannot identify contact names. Check the search page.");
      if(state.seen.includes(key)) throw Error("Repeated results. Export stopped.");
      collect(list);
      if(state.reveal) {
        for(let i=0;i<cards.length;i++){
          check();
          const card = list.children[i];
          const button = card?.querySelector(buttonSelector);
          if(!button || button.disabled || !button.getClientRects().length) continue;
          say("Page " + current() + " of 100 · Checking contact " + (i+1) + " of " + cards.length);
          const before = card.innerText;
          button.click();
          for(let j=0;j<10;j++){
            await wait(500);
            check();
            const row = list.children[i];
            if(!button.isConnected || !button.getClientRects().length ||
               (row && row.innerText!==before && row.innerText.includes("@"))) break;
            if(j===9) state.skipped = (state.skipped || 0) + 1;
          }
          collect(list);
        }
        await wait(1000);
      }
      check();
      collect(list);
      state.seen.push(key);
      if(current() >= lastPage) throw Error("Page 100 complete.");
      const forward = document.querySelector('nav[aria-label*="pagination" i] button[aria-label="Next page" i],button[aria-label="Next page" i]');
      if(forward?.matches(':disabled,[aria-disabled="true"]')) throw Error("Last page reached.");
      const next = new URL(location.href);
      next.searchParams.set("page",current()+1);
      if(!Number.isSafeInteger(current()) || current()<1) throw Error("Invalid page number.");
      state.next = next.href;
      say("Opening page " + (current()+1) + "...");
      await save();
      if(!state.next) throw Error("Stopped.");
      location.assign(state.next);
      await wait(15000);
      if(state.next) throw Error("Navigation stalled. Check the tab for a prompt.");
      throw Error("Stopped.");
    } catch(e) {
      state.next = null;
      say(e.message);
      await save().catch(()=>say("Save results now. Session storage unavailable."));
      busy = false;
      render();
      if(!download.disabled && e.message!=="Stopped.") download.click();
    }
  }
  start.onclick = () => {
    state.next = location.href;
    state.seen = [];
    state.skipped = 0;
    state.reveal = reveal.checked;
    run();
  };
  stop.onclick = () => {state.next=null; say("Stopping..."); save().catch(()=>{});};
  download.onclick = () => {
    const text = Object.keys(state.rows).sort()
      .map((email, index) => {
        const name = typeof state.rows[email] === "string" ? state.rows[email] : "Unknown";
        return (index + 1) + ". " + name + ", " + email;
      })
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text],{type:"text/plain"}));
    a.download = "result.txt";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  let last;
  function refresh(){
    if(busy || last===location.href) return;
    last=location.href;
    render();
    if(samePage(state.next)) run();
    else say(search()?"Run from this page through page 100.":"Sign in and open a contact search.");
  }
  refresh();
  setInterval(refresh,800);
})();

(() => {
  const datasets = atlasCollections.flatMap(([, collection]) => collection);
  const sources = {
    "natural-earth": ["Confini cartografici Natural Earth", "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/"],
    "istat": ["Confini amministrativi ISTAT", "https://www.istat.it/notizia/confini-delle-unita-amministrative-a-fini-statistici-al-1-gennaio-2018-2/"],
  };
  const $ = id => document.getElementById("at-" + id);
  const area = $("area");
  const keepGreen = $("keep");
  let game;
  let locked = false;
  let timer;

  const map = new QuizMap($("map"), $("regions"), $("context"), choose, () => locked);
  let optionIndex = 0;
  for (const [label, collection] of atlasCollections) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const dataset of collection) {
      group.append(new Option(dataset.label + " (" + dataset.regions.length + ")", optionIndex++));
    }
    area.append(group);
  }

  function showAreaInfo(dataset) {
    const details = $("area-info");
    const source = $("area-source");
    const attribution = sources[dataset.source || "natural-earth"];
    details.open = false;
    details.hidden = false;
    $("area-description").textContent = dataset.description;
    $("area-list").textContent = dataset.regions.map(([name]) => name)
      .sort((a, b) => a.localeCompare(b, "it")).join(", ") + ".";
    source.parentElement.hidden = !attribution;
    if (attribution) [source.textContent, source.href] = attribution;
  }

  function start() {
    clearTimeout(timer);
    locked = false;
    const dataset = datasets[area.value];
    game = new QuizEngine(dataset.regions);
    map.load(dataset.regions, dataset.context);
    $("stars").replaceChildren();
    showAreaInfo(dataset);
    $("announcement").textContent = "Tentativo 1 di 3";
    render();
  }

  function stats() {
    $("progress").textContent = game.index + "/" + game.total;
    $("score").textContent = game.score + "/" + game.maxScore;
  }

  function render() {
    $("game").hidden = game.complete;
    $("end").hidden = !game.complete;
    stats();
    if (game.complete) {
      $("end-progress").textContent = game.total + " domande su " + game.total;
      $("final").textContent = game.score + " / " + game.maxScore;
      $("again").focus();
      return;
    }
    $("target").textContent = game.regions[game.current][0] + "?";
  }

  function paintSolved() {
    for (const [index, path] of map.paths.entries()) {
      path.classList.toggle("solved", keepGreen.checked && game.solved.has(index));
    }
  }

  function vibrate(pattern) {
    try { navigator.vibrate?.(pattern); } catch { /* Il browser può bloccare la vibrazione. */ }
  }

  function stars(path, count, event) {
    const bounds = path.getBBox();
    const point = map.svg.createSVGPoint();
    point.x = bounds.x + bounds.width / 2;
    point.y = bounds.y + bounds.height / 2;
    const screen = event
      ? { x: event.clientX, y: event.clientY }
      : point.matrixTransform(map.svg.getScreenCTM());
    const frame = $("frame").getBoundingClientRect();
    const container = $("stars");
    container.style.left = Math.max(50, Math.min(frame.width - 50, screen.x - frame.left)) + "px";
    container.style.top = Math.max(55, Math.min(frame.height - 24, screen.y - frame.top)) + "px";
    for (let index = 0; index < count; index++) {
      const star = document.createElement("span");
      star.textContent = "★";
      star.style.animationDelay = index * 50 + "ms";
      container.append(star);
    }
  }

  function finish() {
    locked = false;
    $("stars").replaceChildren();
    $("announcement").textContent = "Tentativo 1 di 3";
    render();
  }

  function choose(index, event) {
    if (locked) return;
    const result = game.guess(index);
    if (!result) return;

    locked = true;
    const path = map.paths[index];
    if (result.correct) {
      path.classList.add("correct");
      paintSolved();
      stars(path, result.points, event);
      vibrate([25, 45, 25]);
      stats();
      $("announcement").textContent = result.points === 1 ? "Corretto. +1 punto" : "Corretto. +" + result.points + " punti";
      timer = setTimeout(() => {
        path.classList.remove("correct");
        finish();
      }, 1000);
      return;
    }

    path.classList.add("wrong");
    vibrate(50);
    $("announcement").textContent = "Risposta errata";
    timer = setTimeout(() => {
      path.classList.remove("wrong");
      if (!result.exhausted) {
        locked = false;
        $("announcement").textContent = "Riprova. Tentativo " + (game.tries + 1) + " di 3";
        return;
      }
      const answer = map.paths[result.answer];
      map.showAnswer(answer);
      answer.classList.add("reveal");
      vibrate([65, 80, 65]);
      stats();
      $("announcement").textContent = "Risposta corretta: " + game.regions[result.answer][0] + ". 0 punti";
      timer = setTimeout(() => {
        answer.classList.remove("reveal");
        finish();
      }, 1400);
    }, 420);
  }

  area.addEventListener("change", start);
  keepGreen.addEventListener("change", paintSolved);
  $("reset").onclick = $("again").onclick = start;
  $("plus").onclick = () => map.zoom(0.6);
  $("minus").onclick = () => map.zoom(1 / 0.6);
  $("fit").onclick = () => { if (!locked) map.fit(); };
  area.value = "0";
  keepGreen.checked = true;
  start();
  $("open-help").hidden = true;
  $("options").hidden = false;
})();

import "./style.css";
import "bootstrap/dist/css/bootstrap.min.css";

const currencyFormat = new Intl.NumberFormat("hu-HU", {
  style: "currency",
  currency: "HUF",
  minimumFractionDigits: 0
});

let ettermek = [];

async function init() {
  await loadData();
  kiiras();

  document.getElementById("etteremForm").addEventListener("submit", formSubmit);
}

async function loadData() {
  const res = await fetch("http://localhost:3000/ettermek");
  ettermek = await res.json();
}

async function nyitvaGombClick(etterem) {
  await fetch("http://localhost:3000/ettermek/" + etterem.id, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nyitva: !etterem.nyitva
    })
  });

  await loadData();
  kiiras();
}

async function hazhozGombClick(etterem) {
  await fetch("http://localhost:3000/ettermek/" + etterem.id, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      hazhozSzallitas: !etterem.hazhozSzallitas
    })
  });

  await loadData();
  kiiras();
}

async function szamlaErtekValtozt(etterem, delta) {
  await fetch("http://localhost:3000/ettermek/" + etterem.id, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      atlagosSzamla: etterem.atlagosSzamla + delta
    })
  });

  await loadData();
  kiiras();
}


function kiiras() {
  const tBody = document.getElementById("tableEttermek");
  tBody.replaceChildren();

  for (const etterem of ettermek) {
    const tr = document.createElement("tr");

    const tdNev = document.createElement("td");
    const tdSzamla = document.createElement("td");
    const tdKonyha = document.createElement("td");
    const tdNyitva = document.createElement("td");
    const tdHazhoz = document.createElement("td");
    const tdMuvelet = document.createElement("td");

    tdNev.className = "align-middle";
    tdSzamla.className = "align-middle";
    tdKonyha.className = "align-middle";
    tdNyitva.className = "align-middle";
    tdHazhoz.className = "align-middle";
    tdMuvelet.className = "align-middle";

    tdNev.textContent = etterem.nev;
    tdKonyha.textContent = etterem.konyhaTipus;

    const szamlaDiv = document.createElement("div");
    const gombokDiv = document.createElement("div");
    const nyitvaDiv = document.createElement("div");
    const hazhozDiv = document.createElement("div");

    szamlaDiv.className = "d-flex gap-2 flex-column flex-md-row align-items-center justify-content-between";
    gombokDiv.className = "d-flex gap-1";
    nyitvaDiv.className = "d-flex gap-2 flex-column flex-md-row align-items-center justify-content-between";
    hazhozDiv.className = "d-flex gap-2 flex-column flex-md-row align-items-center justify-content-between";

    const szamlaSzoveg = currencyFormat.format(etterem.atlagosSzamla);
    const nyitvaSzoveg = etterem.nyitva ? "igen" : "nem";
    const hazhozSzoveg = etterem.hazhozSzallitas ? "igen" : "nem";

    szamlaDiv.appendChild(document.createTextNode(szamlaSzoveg));
    nyitvaDiv.appendChild(document.createTextNode(nyitvaSzoveg));
    hazhozDiv.appendChild(document.createTextNode(hazhozSzoveg));

    const novelGomb = document.createElement("button");
    const csokkGomb = document.createElement("button");
    const nyitvaGomb = document.createElement("button");
    const hazhozGomb = document.createElement("button");

    novelGomb.className = "btn btn-outline-success p-0";
    csokkGomb.className = "btn btn-outline-danger p-0";
    nyitvaGomb.className = "btn btn-outline-secondary p-0";
    hazhozGomb.className = "btn btn-outline-secondary p-0";

    novelGomb.style.height = novelGomb.style.width
                           = csokkGomb.style.height
                           = csokkGomb.style.width
                           = hazhozGomb.style.height
                           = hazhozGomb.style.width
                           = nyitvaGomb.style.height
                           = nyitvaGomb.style.width
                           = "36px";

    novelGomb.textContent = "🔼";
    csokkGomb.textContent = "🔽";
    nyitvaGomb.textContent = "🔄️";
    hazhozGomb.textContent = "🔄️";

    novelGomb.addEventListener("click", () => szamlaErtekValtozt(etterem, 1));
    csokkGomb.addEventListener("click", () => szamlaErtekValtozt(etterem, -1));
    nyitvaGomb.addEventListener("click", () => nyitvaGombClick(etterem));
    hazhozGomb.addEventListener("click", () => hazhozGombClick(etterem));

    gombokDiv.appendChild(csokkGomb);
    gombokDiv.appendChild(novelGomb);
    szamlaDiv.appendChild(gombokDiv);
    nyitvaDiv.appendChild(nyitvaGomb);
    hazhozDiv.appendChild(hazhozGomb);

    tdSzamla.appendChild(szamlaDiv);
    tdNyitva.appendChild(nyitvaDiv);
    tdHazhoz.appendChild(hazhozDiv);

    const btnDelete = document.createElement("button");
    btnDelete.textContent = "Törlés";
    btnDelete.className = "btn btn-danger";

    btnDelete.addEventListener("click", async () => {
      if (confirm(`Kitörli a(z) '${etterem.nev}' nevű éttermet?`)) {
        await fetch("http://localhost:3000/ettermek/" + etterem.id, {
          method: "DELETE",
        });
        await loadData();
        kiiras();
      }
    });

    tdMuvelet.appendChild(btnDelete);

    tr.appendChild(tdNev);
    tr.appendChild(tdSzamla);
    tr.appendChild(tdKonyha);
    tr.appendChild(tdNyitva);
    tr.appendChild(tdHazhoz);
    tr.appendChild(tdMuvelet);

    tBody.appendChild(tr);
  }

  const pRekordok = document.getElementById("pRekordok");
  const pOsszeg = document.getElementById("pOsszeg");
  const pAtlag = document.getElementById("pAtlag");
  const pNyitottak = document.getElementById("pNyitottak");

  const osszeg = ettermek.reduce(
    (acc, etterem) => acc + etterem.atlagosSzamla,
    0,
  );

  pRekordok.textContent = ettermek.length;
  pOsszeg.textContent = currencyFormat.format(osszeg);
  pAtlag.textContent = currencyFormat.format(osszeg / ettermek.length);
  pNyitottak.textContent = ettermek.filter((etterem) => etterem.nyitva).length;
}

async function formSubmit(ev) {
  ev.preventDefault();

  const nev = document.getElementById("inputNev").value;
  const atlagosSzamla = document.getElementById("inputAtlag").valueAsNumber;
  const konyhaTipus = document.getElementById("inputKonyha").value;
  const nyitva = document.getElementById("checkNyitva").checked;
  const hazhozSzallitas = document.getElementById("checkSzallitas").checked;

  if (
    Number.isNaN(atlagosSzamla) ||
    nev.trim().length === 0 ||
    konyhaTipus.trim().length === 0
  ) {
    return;
  }

  ev.target.reset();

  await fetch("http://localhost:3000/ettermek", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nev,
      atlagosSzamla,
      konyhaTipus,
      nyitva,
      hazhozSzallitas,
    }),
  });
  await loadData();
  kiiras();
}

document.addEventListener("DOMContentLoaded", init);

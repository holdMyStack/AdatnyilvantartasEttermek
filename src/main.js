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
    tdSzamla.textContent = currencyFormat.format(etterem.atlagosSzamla);
    tdKonyha.textContent = etterem.konyhaTipus;

    const nyitvaDiv = document.createElement("div");
    const hazhozDiv = document.createElement("div");

    nyitvaDiv.className = "d-flex gap-2 flex-column flex-md-row align-items-center justify-content-between";
    hazhozDiv.className = "d-flex gap-2 flex-column flex-md-row align-items-center justify-content-between";

    const nyitvaSzoveg =  etterem.nyitva ? "igen" : "nem";
    const hazhozSzoveg = etterem.hazhozSzallitas ? "igen" : "nem";

    nyitvaDiv.appendChild(document.createTextNode(nyitvaSzoveg));
    hazhozDiv.appendChild(document.createTextNode(hazhozSzoveg));

    const nyitvaGomb = document.createElement("button");
    const hazhozGomb = document.createElement("button");

    nyitvaGomb.className = "btn btn-outline-secondary p-0";
    hazhozGomb.className = "btn btn-outline-secondary p-0";

    nyitvaGomb.style.height = nyitvaGomb.style.width = "36px";
    hazhozGomb.style.height = hazhozGomb.style.width = "36px";

    nyitvaGomb.textContent = "🔄️";
    hazhozGomb.textContent = "🔄️";

    nyitvaGomb.addEventListener("click", () => nyitvaGombClick(etterem));
    hazhozGomb.addEventListener("click", () => hazhozGombClick(etterem));

    nyitvaDiv.appendChild(nyitvaGomb);
    hazhozDiv.appendChild(hazhozGomb);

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

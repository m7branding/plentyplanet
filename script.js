const state = {
  step: 0,
  antwoorden: {
    doel: null,
    uitdaging: null,
    verbruik: null,
    locatie: null,
    prioriteiten: [],
    diensten: [],
    planning: null,
    organisatie: {
      naam: "",
      email: "",
      type: "",
      locaties: "",
      opmerking: ""
    }
  }
};

const opties = {
  doel: [
    "Compliance en regelgeving",
    "Onafhankelijkheid van het net / stabiele energieprijs",
    "Biodiversiteit en CO₂-reductie",
    "Alles in balans: financieel + impact"
  ],
  uitdaging: [
    "Ik loop vast in wet- en regelgeving",
    "Ik maak me zorgen over energieprijzen",
    "Er is te weinig actie voor herstel van natuur/landschap",
    "Ik ben het stikstofgelazer zat — wij willen full-electric"
  ],
  verbruik: ["Klein (<100 MWh)", "Middel (100–500 MWh)", "Groot (500+ MWh)"],
  prioriteiten: [
    "Snelle terugverdientijd",
    "Minimale netcongestie-risico's",
    "Laden van wagenpark",
    "Ruimtelijke kwaliteit / landschap",
    "Draagvlak intern en extern"
  ],
  diensten: [
    "Engineering & Consultancy",
    "Energie infra",
    "Projectmanagement",
    "Business case development",
    "Feasibility"
  ],
  planning: ["Start binnen 3 maanden", "Dit jaar", "Volgend jaar", "Eerst oriëntatie"]
};

const stappen = [renderDoel, renderUitdaging, renderVerbruik, renderPrioriteiten, renderDienstenPlanning, renderAfronding];

const container = document.getElementById("questionContainer");
const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");
const stepLabel = document.getElementById("stepLabel");
const progressBar = document.getElementById("progressBar");

backBtn.addEventListener("click", () => {
  if (state.step > 0) {
    state.step -= 1;
    update();
  }
});

nextBtn.addEventListener("click", () => {
  if (state.step < stappen.length - 1) {
    state.step += 1;
    update();
  } else {
    alert("Bedankt! De intake is klaar om met Plenty Planet te delen.");
  }
});

function update() {
  stepLabel.textContent = `Stap ${state.step + 1} van ${stappen.length}`;
  progressBar.style.width = `${((state.step + 1) / stappen.length) * 100}%`;
  backBtn.disabled = state.step === 0;
  nextBtn.textContent = state.step === stappen.length - 1 ? "Intake delen" : "Volgende";
  container.innerHTML = "";
  stappen[state.step]();
}

function heading(titel, subtitel) {
  const h = document.createElement("h2");
  h.textContent = titel;
  const p = document.createElement("p");
  p.textContent = subtitel;
  container.append(h, p);
}

function keuzeButtons(list, selected, onSelect, multiple = false) {
  const wrap = document.createElement("div");
  wrap.className = "options";

  list.forEach((item) => {
    const btn = document.getElementById("optionTemplate").content.firstElementChild.cloneNode(true);
    btn.textContent = item;
    const isSelected = multiple ? selected.includes(item) : selected === item;
    if (isSelected) btn.classList.add("selected");
    btn.addEventListener("click", () => onSelect(item));
    wrap.append(btn);
  });

  container.append(wrap);
}

function renderDoel() {
  heading("Wat is uw belangrijkste doel?", "Kies de ambitie die uw besluitvorming het meest stuurt.");
  keuzeButtons(opties.doel, state.antwoorden.doel, (item) => {
    state.antwoorden.doel = item;
    update();
  });
}

function renderUitdaging() {
  heading("Wat is momenteel uw grootste uitdaging?", "Dit helpt ons de intake direct op uw context af te stemmen.");
  keuzeButtons(opties.uitdaging, state.antwoorden.uitdaging, (item) => {
    state.antwoorden.uitdaging = item;
    update();
  });
}

function renderVerbruik() {
  heading("Hoe groot is uw energieverbruik ongeveer?", "Indicatief is voldoende voor een eerste oplossingsrichting.");
  keuzeButtons(opties.verbruik, state.antwoorden.verbruik, (item) => {
    state.antwoorden.verbruik = item;
    update();
  });

  const fieldWrap = document.createElement("div");
  fieldWrap.className = "fields";
  fieldWrap.innerHTML = `
    <label>Regio / locatie
      <input type="text" placeholder="bijv. Noord-Brabant" value="${state.antwoorden.locatie || ""}" />
    </label>
    <label>Type organisatie
      <select>
        <option value="">Kies type</option>
        <option ${state.antwoorden.organisatie.type === "Industrie" ? "selected" : ""}>Industrie</option>
        <option ${state.antwoorden.organisatie.type === "Logistiek" ? "selected" : ""}>Logistiek</option>
        <option ${state.antwoorden.organisatie.type === "Vastgoed" ? "selected" : ""}>Vastgoed</option>
        <option ${state.antwoorden.organisatie.type === "Publiek" ? "selected" : ""}>Publieke organisatie</option>
      </select>
    </label>
  `;

  const [locInput, orgSelect] = fieldWrap.querySelectorAll("input, select");
  locInput.addEventListener("input", (e) => (state.antwoorden.locatie = e.target.value));
  orgSelect.addEventListener("change", (e) => (state.antwoorden.organisatie.type = e.target.value));

  container.append(fieldWrap);
}

function renderPrioriteiten() {
  heading("Waar wilt u vooral op sturen?", "Kies maximaal 3 prioriteiten.");
  keuzeButtons(
    opties.prioriteiten,
    state.antwoorden.prioriteiten,
    (item) => {
      const arr = state.antwoorden.prioriteiten;
      if (arr.includes(item)) {
        state.antwoorden.prioriteiten = arr.filter((v) => v !== item);
      } else if (arr.length < 3) {
        state.antwoorden.prioriteiten = [...arr, item];
      }
      update();
    },
    true
  );
}

function renderDienstenPlanning() {
  heading("Welke ondersteuning zoekt u?", "Selecteer gewenste diensten en uw globale planning.");
  keuzeButtons(
    opties.diensten,
    state.antwoorden.diensten,
    (item) => {
      const arr = state.antwoorden.diensten;
      state.antwoorden.diensten = arr.includes(item) ? arr.filter((v) => v !== item) : [...arr, item];
      update();
    },
    true
  );

  const planner = document.createElement("div");
  planner.className = "options";
  planner.style.marginTop = "0.5rem";
  opties.planning.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = `option ${state.antwoorden.planning === item ? "selected" : ""}`;
    btn.textContent = item;
    btn.addEventListener("click", () => {
      state.antwoorden.planning = item;
      update();
    });
    planner.append(btn);
  });
  container.append(planner);
}

function renderAfronding() {
  heading("Uw voorstel met Plenty Planet", "Op basis van uw antwoorden adviseren we deze oplossingsrichting.");

  const oplossingen = berekenOplossingen();
  const s = document.createElement("div");
  s.className = "summary";
  s.innerHTML = `
    <div><strong>Voorgestelde oplossingen:</strong> ${oplossingen.join(" + ")}</div>
    <div><strong>Inzet diensten:</strong> ${state.antwoorden.diensten.join(", ") || "Nader te bepalen"}</div>
    <div><strong>Extra impact:</strong> 2% investeringsregeling met Your.EARTH meenemen in business case.</div>
  `;

  const form = document.createElement("div");
  form.className = "fields";
  form.innerHTML = `
    <label>Organisatienaam
      <input data-key="naam" value="${state.antwoorden.organisatie.naam}" placeholder="Naam organisatie" />
    </label>
    <label>Zakelijke e-mail
      <input data-key="email" type="email" value="${state.antwoorden.organisatie.email}" placeholder="naam@organisatie.nl" />
    </label>
    <label>Aantal locaties
      <input data-key="locaties" value="${state.antwoorden.organisatie.locaties}" placeholder="bijv. 3 locaties" />
    </label>
    <label>Opmerking of context
      <textarea data-key="opmerking" placeholder="Eventuele details over assets, netaansluiting of vergunningen.">${state.antwoorden.organisatie.opmerking}</textarea>
    </label>
  `;

  form.querySelectorAll("input, textarea").forEach((el) => {
    el.addEventListener("input", (e) => {
      const key = e.target.dataset.key;
      state.antwoorden.organisatie[key] = e.target.value;
    });
  });

  container.append(s, form);
}

function berekenOplossingen() {
  const result = new Set();

  if (state.antwoorden.uitdaging?.includes("energieprijzen")) {
    result.add("Battery Storage");
    result.add("Solar on Roof");
  }

  if (state.antwoorden.prioriteiten.includes("Laden van wagenpark")) {
    result.add("Laadpalen");
    result.add("Solar Car Parks");
  }

  if (state.antwoorden.doel?.includes("Biodiversiteit")) {
    result.add("Solar Parks");
  }

  if (state.antwoorden.uitdaging?.includes("stikstof")) {
    result.add("Solar on Roof");
    result.add("Laadpalen");
  }

  if (result.size === 0) {
    result.add("Solar Parks");
    result.add("Solar Car Parks");
  }

  return [...result];
}

update();

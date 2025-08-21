// Recupera dati da localStorage
let spese = JSON.parse(localStorage.getItem("spese")) || [];

// Funzione per aggiornare UI e riepilogo
function aggiornaUI() {
  const lista = document.getElementById("listaSpese");
  lista.innerHTML = "";

  const oggi = new Date();
  const oggiStr = oggi.toISOString().split("T")[0];

  // Calcolo inizio settimana (lunedì)
  const startSettimana = new Date(oggi);
  const day = startSettimana.getDay();
  const diff = startSettimana.getDate() - day + (day === 0 ? -6 : 1);
  startSettimana.setDate(diff);

  const startMese = new Date(oggi.getFullYear(), oggi.getMonth(), 1);

  let totGiorno = 0, totSettimana = 0, totMese = 0;

  spese.forEach((s, index) => {
    const li = document.createElement("li");
    li.textContent = `${s.data} - ${s.descrizione} (${s.unita}) : €${s.importo}`;

    // Bottone ❌ per eliminare singola spesa
    const btn = document.createElement("button");
    btn.textContent = "❌";
    btn.addEventListener("click", () => {
      if (confirm("Vuoi davvero eliminare questa spesa?")) {
        spese.splice(index, 1);
        localStorage.setItem("spese", JSON.stringify(spese));
        aggiornaUI();
      }
    });

    li.appendChild(btn);
    lista.appendChild(li);

    const d = new Date(s.data);
    if (s.data === oggiStr) totGiorno += s.importo;
    if (d >= startSettimana && d <= oggi) totSettimana += s.importo;
    if (d >= startMese && d <= oggi) totMese += s.importo;
  });

  document.getElementById("totGiorno").textContent = totGiorno.toFixed(2);
  document.getElementById("totSettimana").textContent = totSettimana.toFixed(2);
  document.getElementById("totMese").textContent = totMese.toFixed(2);

  localStorage.setItem("spese", JSON.stringify(spese));
}

// Gestione form
document.getElementById("expenseForm").addEventListener("submit", e => {
  e.preventDefault();
  const descrizione = document.getElementById("descrizione").value;
  const unita = document.getElementById("unita").value;
  const importo = parseFloat(document.getElementById("importo").value);
  const data = document.getElementById("data").value;

  if (!descrizione || !unita || !importo || !data) return;

  spese.push({ descrizione, unita, importo, data });
  aggiornaUI();
  e.target.reset();
});

// Esporta in PDF
document.getElementById("exportPDF").addEventListener("click", () => {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("📊 Report Spese Materiale Edile", 10, 15);

  let y = 30;
  spese.forEach((s) => {
    doc.setFontSize(12);
    doc.text(`${s.data} - ${s.descrizione} (${s.unita}) : €${s.importo}`, 10, y);
    y += 10;
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
  });

  y += 10;
  doc.setFontSize(14);
  doc.text(`Totale Giorno: €${document.getElementById("totGiorno").textContent}`, 10, y); y+=10;
  doc.text(`Totale Settimana: €${document.getElementById("totSettimana").textContent}`, 10, y); y+=10;
  doc.text(`Totale Mese: €${document.getElementById("totMese").textContent}`, 10, y);

  doc.save("spese_materiali.pdf");
});

// Cancella tutte le spese
document.getElementById("clearSpese").addEventListener("click", () => {
  if (confirm("Sei sicuro di voler cancellare tutte le spese?")) {
    spese = [];
    localStorage.removeItem("spese");
    aggiornaUI();
  }
});

// Inizializza
aggiornaUI();

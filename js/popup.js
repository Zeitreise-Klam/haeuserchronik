
function erstelleHausPopup(haus) {

    // Bilder
    const bilder = (haus.bilder || []).map(function(bild) {
        const pfad = "Fotos/" + bild.dateiname;

        return `<img src="${htmlSicher(pfad)}"
            onclick="zeigeGross(this.src)"
            style="width:130px; max-width:100%; cursor:zoom-in;"
            title="Zum Vergrößern anklicken"
            alt="${htmlSicher(bild.beschreibung || bild.dateiname)}">`;
    }).join("");

    // Pfarre mit Link
    const pfarre = htmlSicher(haus.pfarre || "");
    const pfarreAnzeige = haus.pfarre_link
        ? `<a href="${htmlSicher(haus.pfarre_link)}" target="_blank" rel="noopener noreferrer">${pfarre}</a>`
        : pfarre;

    // Adresse mit Link
    const adresse = htmlSicher(haus.adresse || "");
    const adresseAnzeige = haus.adresse_link
        ? `<a href="${htmlSicher(haus.adresse_link)}" target="_blank" rel="noopener noreferrer">${adresse}</a>`
        : adresse;

    // Hausdaten
    const hausdaten = [
        ["Haus_ID:", htmlSicher(haus.haus_id || "") +
            (String(haus.existiert || "").trim().toLowerCase() === "nein"
                ? ' &nbsp; – &nbsp; <span style="color:#b00000;">(Haus existiert nicht mehr)</span>'
                : "")
        ],
        ["Adresse:", adresseAnzeige],
        ["Gemeinde:", haus.gemeinde],
        ["Bezirk/Land/Staat:", [
            haus.bezirk,
            haus.bezirk_land,
            haus.bezirk_staat
        ].filter(wert => wert && String(wert).trim() !== "").join(" – ")],
        [abk("HS") + " / Amt:", haus.herrschaft_amt],
        ["Pfarre:", pfarreAnzeige],
        ["Adresse alt:", haus.adresse_alt],
        ["Bemerkung:", haus.bemerkung]
    ].map(function(e) {
        return `<tr>
            <td style="padding:2px 4px; font-weight:bold;">${e[0]}</td>
            <td style="padding:2px 4px;">${e[1] || ""}</td>
        </tr>`;
    }).join("");

    // Besitzer
    const besitzer = (haus.besitzer || []).map(function(e) {

        const besitzerAnzeige = [
            e.name,
            e.beruf,
            e.bemerkung
        ]
        .filter(wert => wert && String(wert).trim() !== "")
        .map(wert => htmlSicher(wert))
        .join(" – ");

        return `<tr>
            <td style="padding:2px 6px;">
                ${e.quelle_link
                    ? `<a href="${htmlSicher(e.quelle_link)}" target="_blank" rel="noopener noreferrer">${abk(htmlSicher(e.quelle))}</a>`
                    : (e.quelle ? abk(htmlSicher(e.quelle)) : "")}
            </td>
            <td style="padding:2px 6px;">${besitzerAnzeige}</td>
            <td style="padding:2px 6px;">${e.jahr === "nb" ? abk("nb") : htmlSicher(e.jahr)}</td>
        </tr>`;
    }).join("");

    // Sonstige Quellen
    const sonstigeQuellen = (haus.quellen || []).map(function(q) {
        return `<tr>
            <td style="padding:2px 6px;">${htmlSicher(q.quelle_kuerzel)}</td>
            <td style="padding:2px 6px;">${htmlSicher(q.quellenart)}</td>
            <td style="padding:2px 6px;">
                ${q.link
                    ? `<a href="${htmlSicher(q.link)}"
                         target="_blank"
                         rel="noopener noreferrer">Link</a>`
                    : ""}
            </td>
        </tr>`;
    }).join("");

    const sonstigeQuellenTabelle = sonstigeQuellen
        ? `
            <hr style="border:0; border-top:2px solid #ccc; margin:8px 0;">
            <h4 style="margin:10px 0 3px 0; color:#1f5a94;">Sonstige Quellen</h4>
            <table id="quellenTabelle"
                   style="width:100%; border-collapse:collapse; line-height:1.2;">
                <tr style="background:#eeeeee;">
                    <th style="padding:3px 6px; text-align:left;">Kürzel</th>
                    <th style="padding:3px 6px; text-align:left;">Quellenart</th>
                    <th style="padding:3px 6px; text-align:left;">Link</th>
                </tr>
                ${sonstigeQuellen}
            </table>
        `
        : "";

    // --------------------------------
    // MyHeritage-Personen vorbereiten
    // --------------------------------

    const myheritage = haus.myheritage || [];

    window.myHeritageNachHaus = window.myHeritageNachHaus || {};
    window.myHeritageNachHaus[haus.haus_id] = myheritage;

    const myHeritageButton = myheritage.length > 0
        ? `
            <button
                onclick="myHeritageOeffnen(this)"
                data-haus-id="${htmlSicher(haus.haus_id)}"
                style="margin-top:8px; padding:7px 14px; cursor:pointer;">
                Personen im MyHeritage-Stammbaum
            </button>
          `
        : "";

    // --------------------------------
    // Popup zusammenstellen
    // --------------------------------

    return `
    <div class="pdf-inhalt" data-haus-id="${htmlSicher(haus.haus_id)}">

        <h3 style="margin:5px 0 10px 0;">${htmlSicher(haus.historische_bezeichnungen || haus.hausname)}</h3>

        <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${bilder}
        </div>

        <h4 style="margin:10px 0 3px 0; color:#1f5a94;">
            Hausdaten
        </h4>

        <table style="width:100%; border-collapse:collapse; line-height:1.2;">
            ${hausdaten}
        </table>

        <hr style="border:0; border-top:2px solid #ccc; margin:8px 0;">

        <h4 style="margin:5px 0 3px 0; color:#1f5a94;">Besitzer</h4>

        <table style="width:100%; border-collapse:collapse; line-height:1.2;">
            <tr style="background:#eeeeee;">
                <th style="padding:3px 6px; text-align:left;">Quelle</th>
                <th style="padding:3px 6px; text-align:left;">Besitzer - Beruf - Anmerkung</th>
                <th style="padding:3px 6px; text-align:left;">Jahr</th>
            </tr>
            ${besitzer}
        </table>

        ${sonstigeQuellenTabelle}

    </div>

    <button onclick="pdfAnfordern(this)"
        style="margin-top:12px; padding:7px 14px; cursor:pointer;">
        PDF erstellen
    </button>

    ${myHeritageButton}`;
}


// --------------------------------
// MyHeritage-Fenster öffnen
// --------------------------------

function myHeritageOeffnen(button) {

    const hausId = button.dataset.hausId;
    const personen = window.myHeritageNachHaus[hausId] || [];

    myHeritageSchliessen();

    const personenListe = personen.map(function(p) {

        const name = htmlSicher(p.person || "");
        const zeitraum = htmlSicher(p.zeitraum || "");
        const link = String(p.link || "").trim();

		const personenName = link && /^https?:\/\//i.test(link)
			? `<a href="#"
				 onclick="myHeritageLinkOeffnen('${htmlSicher(link)}'); return false;">
				 ${name}
			   </a>`
			: name;

		return `
			<div style="
				display:flex;
				align-items:baseline;
				padding:5px 4px;
				gap:12px;
			">
				<span style="flex:1;">
					${personenName}
				</span>
				<span style="
					width:110px;
					color:#666;
					text-align:left;
				">
					${zeitraum}
				</span>
			</div>
		`;

    }).join("");

    const fenster = document.createElement("div");
    fenster.id = "myHeritageFenster";

    fenster.style.cssText = `
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.5);
        z-index:10000;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:15px;
    `;

    fenster.innerHTML = `
        <div style="
            background:white;
            width:450px;
            max-width:100%;
            max-height:80vh;
            overflow:auto;
            padding:18px;
            border-radius:8px;
            box-shadow:0 4px 15px rgba(0,0,0,0.3);
        ">
            <h3 style="margin:0 0 12px 0; color:#1f5a94;">
                Personen im MyHeritage-Stammbaum
            </h3>

            ${personenListe}

            <div style="text-align:right; margin-top:15px;">
                <button onclick="myHeritageSchliessen()"
                    style="padding:7px 16px; cursor:pointer;">
                    Schließen
                </button>
            </div>
        </div>
    `;

    fenster.addEventListener("click", function(e) {
        if (e.target === fenster) {
            myHeritageSchliessen();
        }
    });

    document.body.appendChild(fenster);
}

var myHeritageFenster = null;

function myHeritageLinkOeffnen(link) {

    if (!/^https?:\/\//i.test(link)) return;

    if (!myHeritageFenster || myHeritageFenster.closed) {
        myHeritageFenster = window.open(link, "MyHeritage");
    } else {
        myHeritageFenster.location.href = link;
        myHeritageFenster.focus();
    }
}

// --------------------------------
// MyHeritage-Fenster schließen
// --------------------------------

function myHeritageSchliessen() {
    const fenster = document.getElementById("myHeritageFenster");

    if (fenster) {
        fenster.remove();
    }
}


// --------------------------------
// Funktionen Bild groß zeigen
// --------------------------------

function zeigeGross(bild) {
    document.getElementById("grossesBild").src = bild;
    document.getElementById("bildGross").style.display = "flex";
}

function schliesseGross() {
    document.getElementById("bildGross").style.display = "none";
}

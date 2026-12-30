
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

    // --------------------------------
    // Besitzer und Bewohner
    // --------------------------------

    const besitzer = (haus.besitzer || []).map(function(e) {

        // Personenname mit MyHeritage-Link
        const name = htmlSicher(e.name || "");
        const link = String(e.myheritage_link || "").trim();

        const nameAnzeige = name && /^https?:\/\//i.test(link)
            ? `<a href="${htmlSicher(link)}" target="MyHeritage"
                 onclick="myHeritageLinkOeffnen(this.href); return false;">${name}</a>`
            : name;

        // Geburtsjahr und Sterbejahr
        const geburt = String(e.geburtsjahr ?? "").trim();
        const tod = String(e.sterbejahr ?? "").trim();

        // Zeitraum bilden
        const zeitraum = [
            geburt ? "*" + geburt : "",
            tod ? "†" + tod : ""
        ].filter(Boolean).join(" ");

        // Name und Zeitraum zusammenfügen
        const personAnzeige = [
            nameAnzeige,
            zeitraum ? "(" + htmlSicher(zeitraum) + ")" : ""
        ].filter(Boolean).join(" ");

        // Besitzer, Zeitraum, Beruf und Anmerkung
        const besitzerAnzeige = [
            personAnzeige,
            htmlSicher(e.beruf || ""),
            htmlSicher(e.bemerkung || "")
        ].filter(wert => String(wert).trim() !== "")
         .join(" – ");

        return `<tr>
            <td style="padding:1px 4px; vertical-align:top;">
                ${e.quelle_link
                    ? `<a href="${htmlSicher(e.quelle_link)}" target="_blank" rel="noopener noreferrer">${abk(htmlSicher(e.quelle))}</a>`
                    : (e.quelle ? abk(htmlSicher(e.quelle)) : "")}
            </td>
            <td style="padding:1px 4px; vertical-align:top;">${besitzerAnzeige}</td>
            <td style="padding:1px 4px; vertical-align:top;">${e.jahr === "nb" ? abk("nb") : htmlSicher(e.jahr)}</td>
        </tr>`;
    }).join("");

    // --------------------------------
    // Sonstige Quellen
    // --------------------------------

    const sonstigeQuellen = (haus.quellen || []).map(function(q) {
        return `<tr>
            <td style="padding:1px 4px; vertical-align:top;">${htmlSicher(q.quelle_kuerzel)}</td>
            <td style="padding:1px 4px; vertical-align:top;">${htmlSicher(q.quellenart)}</td>
            <td style="padding:1px 4px; vertical-align:top;">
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
                    <th style="padding:2px 4px; text-align:left;">Kürzel</th>
                    <th style="padding:2px 4px; text-align:left;">Quellenart</th>
                    <th style="padding:2px 4px; text-align:left;">Link</th>
                </tr>
                ${sonstigeQuellen}
            </table>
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
                <th style="padding:2px 4px; text-align:left;">Quelle</th>
                <th style="padding:2px 4px; text-align:left;">Besitzer/Bewohner – Beruf – Anmerkung</th>
                <th style="padding:2px 4px; text-align:left;">Jahr</th>
            </tr>
            ${besitzer}
        </table>

        ${sonstigeQuellenTabelle}

    </div>

    <button onclick="pdfAnfordern(this)"
        style="margin-top:12px; padding:7px 14px; cursor:pointer;">
        PDF erstellen
    </button>

    `;
}


// --------------------------------
// MyHeritage-Link im vorhandenen Tab öffnen
// --------------------------------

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
// Funktionen Bild groß zeigen
// --------------------------------

function zeigeGross(bild) {

    document.getElementById("grossesBild").src = bild;
    document.getElementById("bildGross").style.display = "flex";

}

function schliesseGross() {

    document.getElementById("bildGross").style.display = "none";

}

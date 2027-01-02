// --------------------------------
// Kartensteuerung
// --------------------------------

// Eigenes Haussymbol für die Marker
var hausIcon = L.divIcon({
    html: `
        <div style="
            font-size: 25px;
            color: #8B0000;
            text-shadow: 1px 1px 2px white;
            line-height: 28px;
        ">🏠</div>
    `,
    className: "haus-marker",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -18]
});

// --------------------------------
// Darstellungsvariante der Häuser
// --------------------------------

// 1 = bisheriges Haussymbol
// 2 = ausgefüllter Canvas-Kreis
const HAUS_SYMBOL_VARIANTE = 2;

// Aussehen der Kreismarkierung
const HAUS_KREIS_RADIUS = 6;
const HAUS_KREIS_FARBE = "#8B0000";

// Gemeinsame Zeichenfläche für alle Kreise
const hausCanvas = L.canvas();

function hausMarkerErstellen(lat, lon) {

    if (HAUS_SYMBOL_VARIANTE === 2) {

        return L.circleMarker([lat, lon], {
            renderer: hausCanvas,
            radius: HAUS_KREIS_RADIUS,
            fillColor: HAUS_KREIS_FARBE,
            fillOpacity: 1,
            color: "#FFFFFF",
            weight: 1,
            bubblingMouseEvents: false
        });
    }

    return L.marker([lat, lon], {
        icon: hausIcon
    });
}

// --------------------------------
// Verschiedene Kartenhintergründe
// --------------------------------

// CARTO Voyager – mit API-Key
var voyager = L.tileLayer(
    'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=cb1_5tlu_1_50088576875c1b4c800413d8',
    {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 20
    }
);

// OpenTopoMap – Geländekarte
var gelaendekarte = L.tileLayer(
    'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenTopoMap contributors',
        maxZoom: 17
    }
);

// DORIS – historische Urmappe (Franziszeischer Kataster)
var urmappe = L.esri.dynamicMapLayer({
    url: 'https://ags.doris.at/arcgis/rest/services/Rasterdaten/Urmappe/MapServer',
    opacity: 1,
    attribution: 'Urmappe: Land Oberösterreich – DORIS'
});

// Standardkarte
voyager.addTo(karte);

// Kartenauswahl
var karten = {
    "CARTO – Straßenkarte": voyager,
    "OpenTopoMap – Gelände": gelaendekarte,
	"Urmappe – historisch (ca. 1830)": urmappe
};

L.control.layers(karten, null, {
    position: 'topright'
}).addTo(karte);

// --------------------------------
// Hilfe-Button unter Kartenauswahl
// --------------------------------

var HilfeControl = L.Control.extend({
    options: {
        position: 'topright'
    },

    onAdd: function() {
        var container = L.DomUtil.create(
            'div',
            'leaflet-bar leaflet-control'
        );

        var button = L.DomUtil.create('a', '', container);

			button.href = '#';
			button.innerHTML = 'Info';
			button.title = 'Info zur Häuserchronik';
			button.style.width = 'auto';
			button.style.padding = '0 8px';
			button.style.height = '30px';
			button.style.lineHeight = '30px';
			button.style.textAlign = 'center';
			button.style.fontWeight = 'bold';
			button.style.fontSize = '12px';
			button.style.color = '#333';
			button.style.background = 'white';
			button.style.whiteSpace = 'nowrap';
			
        L.DomEvent.disableClickPropagation(container);

        L.DomEvent.on(button, 'click', function(e) {
            L.DomEvent.preventDefault(e);
            document.getElementById('hilfeFenster').style.display = 'block';
            document.getElementById('hilfeHintergrund').style.display = 'block';
        });

        return container;
    }
});

karte.addControl(new HilfeControl());


function hilfeSchliessen() {
    document.getElementById('hilfeFenster').style.display = 'none';
    document.getElementById('hilfeHintergrund').style.display = 'none';
}


// --------------------------------
// Suchfunktion Orts- und Adresssuche
// --------------------------------

var suchMarker = null;

L.Control.geocoder({
    defaultMarkGeocode: false,
    position: 'topleft',
    placeholder: 'Ort oder Adresse suchen...'
})
.on('markgeocode', function(e) {

    // Altes Suchergebnis entfernen
    if (suchMarker) {
        karte.removeLayer(suchMarker);
        suchMarker = null;
    }

    var ort = e.geocode.center;

    // Rote Markierung erzeugen
    suchMarker = L.marker(ort, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34]
        })
    }).addTo(karte);

    // Bezeichnung anzeigen
    suchMarker.bindPopup(
        '<b>Suchergebnis</b><br>' +
        e.geocode.name +
        '<br><small>Zum Löschen Markierung anklicken</small>'
    ).openPopup();

    // Karte zum Suchergebnis bewegen
    karte.setView(ort, 16);

    // Suchmarkierung durch Anklicken löschen
    suchMarker.on('click', function() {
        karte.removeLayer(suchMarker);
        suchMarker = null;
    });

}).addTo(karte);


// --------------------------------
// Gemeinde-Filter
// --------------------------------

// Eindeutiger Schlüssel für eine Gemeinde
function gemeindeSchluessel(haus) {

    return JSON.stringify([
        String(haus.bezirk_staat || "").trim(),
        String(haus.bezirk_land || "").trim(),
        String(haus.bezirk || "").trim(),
        String(haus.gemeinde || "").trim()
    ]);

}

function gemeindeFilterErstellen(haeuser) {

    // Vorhandene Gemeinden ermitteln
    const gemeinden = new Map();

    haeuser.forEach(function(haus) {

        // Nur Häuser mit gültigen Koordinaten
        if (
            !Number.isFinite(Number(haus.breitengrad)) ||
            !Number.isFinite(Number(haus.laengengrad)) ||
            String(haus.breitengrad).trim() === "" ||
            String(haus.laengengrad).trim() === ""
        ) return;

        const gemeinde =
            String(haus.gemeinde || "").trim();

        if (!gemeinde) return;

        const schluessel = gemeindeSchluessel(haus);

        gemeinden.set(schluessel, {
            schluessel: schluessel,
            staat: String(haus.bezirk_staat || "").trim(),
            land: String(haus.bezirk_land || "").trim(),
            bezirk: String(haus.bezirk || "").trim(),
            gemeinde: gemeinde
        });

    });

    // Sortierung nach Staat, Land, Bezirk und Gemeinde
    const sortierteGemeinden =
        [...gemeinden.values()].sort((a, b) =>
            a.staat.localeCompare(b.staat, "de") ||
            a.land.localeCompare(b.land, "de") ||
            a.bezirk.localeCompare(b.bezirk, "de") ||
            a.gemeinde.localeCompare(b.gemeinde, "de")
        );

    // Gemeinden nach Staat, Land und Bezirk gruppieren
    const gruppen = new Map();

    sortierteGemeinden.forEach(function(eintrag) {

        const gruppe = [
            eintrag.staat,
            eintrag.land,
            eintrag.bezirk
        ].join(" – ");

        if (!gruppen.has(gruppe)) {
            gruppen.set(gruppe, []);
        }

        gruppen.get(gruppe).push(eintrag);

    });

    // Leaflet-Steuerelement erstellen
    const filter = L.control({ position: "topleft" });

    filter.onAdd = function() {

        const div = L.DomUtil.create("div", "gemeinde-filter");

        div.innerHTML = `
			<label for="gemeindeFilter"
				   class="such-symbol"
				   title="Gemeinde auswählen"
				   aria-label="Gemeinde auswählen">
				<svg viewBox="0 0 48 48"
					 width="26"
					 height="26"
					 aria-hidden="true">
					<g fill="#345888">
						<path d="M22 2h3v13h-3z
								 M25 3c5 2 8-2 12 0v7
								 c-5-2-8 2-12 0z"/>
						<path d="M5 43V23h10v-6l9-7
								 9 7v6h10v20H29V32
								 a5 5 0 0 0-10 0v11z"/>
						<path d="M2 45h44v2H2z
								 M5 41h38v3H5z"/>
					</g>
					<g fill="white">
						<circle cx="24" cy="20" r="3.5"/>

						<rect x="9" y="27" width="4" height="3"/>
						<rect x="9" y="33" width="4" height="3"/>
						<rect x="9" y="39" width="4" height="3"/>

						<rect x="35" y="27" width="4" height="3"/>
						<rect x="35" y="33" width="4" height="3"/>
						<rect x="35" y="39" width="4" height="3"/>
					</g>
				</svg>
			</label>

			<select id="gemeindeFilter">
				<option value="">Alle Gemeinden</option>

				${[...gruppen.entries()].map(([gruppe, orte]) => `
					<optgroup label="${htmlSicher(gruppe)}">

						${orte.map(ort => `
							<option value="${htmlSicher(ort.schluessel)}">
								${htmlSicher(ort.gemeinde)}
							</option>
						`).join("")}

					</optgroup>
				`).join("")}

			</select>
        `;

        L.DomEvent.disableClickPropagation(div);

        return div;
    };

    filter.addTo(karte);

	// Gemeindefilter anwenden
	document.getElementById("gemeindeFilter")
		.addEventListener("change", function() {

			// Haus- und Herrschaftssuche leeren
			[
				"hausSucheEingabe",
				"herrschaftSucheEingabe"
			].forEach(function(id) {

				const feld = document.getElementById(id);

				if (feld) feld.value = "";

			});

			// Trefferlisten leeren
			[
				"hausSucheErgebnisse",
				"herrschaftSucheErgebnisse"
			].forEach(function(id) {

				const liste = document.getElementById(id);

				if (liste) liste.innerHTML = "";

			});

			// Aktiven Herrschaftsfilter zurücksetzen
			herrschaftSuchfilter = "";
			herrschaftExakt = false;

			// Gemeindefilter anwenden
			hausFilterAnwenden();

		});

		// Haussuche erstellen
		karte.addControl(new HausSucheControl());

		// Herrschaftssuche erstellen
		karte.addControl(new HerrschaftSucheControl());

} // Ende gemeindeFilterErstellen()

// --------------------------------
// Einstellungen der Herrschaftssuche
// --------------------------------

var herrschaftSuchfilter = "";
var herrschaftExakt = false;


// --------------------------------
// Gemeinsame Filterfunktion
// Gemeinde und Herrschaft/Amt
// --------------------------------

function hausFilterAnwenden() {

    const gemeinde =
        document.getElementById("gemeindeFilter")?.value || "";

    const sichtbareMarker = [];

    hausMarkerListe.forEach(function(eintrag) {

        const haus = eintrag.haus;

		const hausGemeinde =
			gemeindeSchluessel(haus);

        const hausHerrschaft =
            String(haus.herrschaft_amt || "")
                .trim().toLowerCase();

        const gemeindePasst =
            !gemeinde || hausGemeinde === gemeinde;

        const herrschaftPasst =
            !herrschaftSuchfilter ||
            (herrschaftExakt
                ? hausHerrschaft === herrschaftSuchfilter
                : hausHerrschaft.includes(herrschaftSuchfilter));

        // Beide Filterbedingungen müssen erfüllt sein
        if (gemeindePasst && herrschaftPasst) {

            eintrag.marker.addTo(karte);
            sichtbareMarker.push(eintrag.marker);

        } else {

            karte.removeLayer(eintrag.marker);

        }

    });

    // Zoom auf die ausgewählten Häuser
    if (sichtbareMarker.length > 0) {

        const gruppenBereich =
            L.featureGroup(sichtbareMarker);

        karte.fitBounds(gruppenBereich.getBounds(), {
            padding: [40, 40],
            maxZoom: 16
        });

    } else {

        // Keine Häuser gefunden
        karte.setView([48.227266, 14.785529], 13);

    }

}

// --------------------------------
// Google Maps in neuem Tab öffnen
// --------------------------------

var GoogleMapsControl = L.Control.extend({

    options: {
        position: "topright"
    },

    onAdd: function() {

        var container = L.DomUtil.create(
            "div",
            "leaflet-bar leaflet-control"
        );

        var link = L.DomUtil.create(
            "a",
            "",
            container
        );

        link.innerHTML = "Google Maps öffnen";
        link.href = "#";
        link.title = "Aktuellen Kartenausschnitt in Google Maps öffnen";

        link.style.width = "auto";
        link.style.padding = "0 8px";
        link.style.fontSize = "12px";
        link.style.whiteSpace = "nowrap";

        L.DomEvent.disableClickPropagation(container);

        L.DomEvent.on(link, "click", function(e) {

            L.DomEvent.preventDefault(e);

            var position = karte.getCenter();
            var zoom = karte.getZoom();

            var url =
                "https://www.google.com/maps/@" +
                position.lat + "," +
                position.lng + "," +
                zoom + "z";

            window.open(url, "_blank");

        });

        return container;
    }
});

karte.addControl(new GoogleMapsControl());

// --------------------------------
// Koordinaten aus Karte übernehmen
// --------------------------------

// Dezimalzeichen für Excel
const koordinatenDezimalzeichen = ",";

var KoordinatenControl = L.Control.extend({

    options: {
        position: "topright"
    },

    onAdd: function(karte) {

        var container = L.DomUtil.create(
            "div",
            "leaflet-bar leaflet-control"
        );

        var button = L.DomUtil.create("a", "", container);

        button.href = "#";
        button.innerHTML = "⌖ Koord.";
        button.title = "Koordinaten ermitteln";
        button.style.width = "auto";
        button.style.padding = "0 8px";
        button.style.height = "30px";
        button.style.lineHeight = "30px";
        button.style.fontWeight = "bold";
        button.style.fontSize = "12px";
        button.style.background = "white";

        var aktiv = false;

        L.DomEvent.disableClickPropagation(container);

        function modusSetzen(wert) {

            aktiv = wert;

            karte.getContainer().style.cursor =
                aktiv ? "crosshair" : "";

            button.style.background =
                aktiv ? "#1f5a94" : "white";

            button.style.color =
                aktiv ? "white" : "#333";
        }

        // Koordinatenauswahl ein- und ausschalten
        L.DomEvent.on(button, "click", function(e) {

            L.DomEvent.preventDefault(e);

            modusSetzen(!aktiv);
        });

        // Klick auf die Karte
        karte.on("click", async function(e) {

            if (!aktiv) return;

            modusSetzen(false);

            const breite = e.latlng.lat.toFixed(6)
                .replace(".", koordinatenDezimalzeichen);

            const laenge = e.latlng.lng.toFixed(6)
                .replace(".", koordinatenDezimalzeichen);

            // Tabulator als Spaltentrenner für Excel
            const koordinaten = breite + "\t" + laenge;

            let meldung;

            try {

                await navigator.clipboard.writeText(
                    koordinaten
                );

                meldung = "<b>Koordinaten kopiert!</b>";

            } catch (fehler) {

                meldung = "<b>Bitte Koordinaten manuell kopieren.</b>";
            }

            L.popup()
                .setLatLng(e.latlng)
                .setContent(
                    meldung +
                    "<br>Breitengrad: " + breite +
                    "<br>Längengrad: " + laenge
                )
                .openOn(karte);

        });

        return container;
    }
});

karte.addControl(new KoordinatenControl());

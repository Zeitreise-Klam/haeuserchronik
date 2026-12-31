// --------------------------------
// Suche nach Hausnamen und historischen Bezeichnungen
// --------------------------------

// --------------------------------
// Anzeigevariante der Haussuchergebnisse
// 1 = Hausname – Historische Bezeichnungen
// 2 = Hausname – Gemeinde
// --------------------------------

const HAUS_SUCHE_ANZEIGEVARIANTE = 2;

var HausSucheControl = L.Control.extend({

    options: {
        position: "topleft"
    },

    onAdd: function() {

        var container = L.DomUtil.create(
            "div",
            "haus-suche"
        );

		container.innerHTML = `
			<div class="such-zeile">

				<label for="hausSucheEingabe"
					   class="such-symbol"
					   title="Hausname oder historische Bezeichnung suchen">
					🏠
				</label>

				<input
					type="text"
					id="hausSucheEingabe"
					placeholder="Hausname suchen..."
					aria-label="Hausname oder historische Bezeichnung suchen"
				>

			</div>

			<div
				id="hausSucheErgebnisse"
				class="haus-suche-ergebnisse">
			</div>
		`;

        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);

        var eingabe = container.querySelector("input");
        var ergebnisse = container.querySelector(
            "#hausSucheErgebnisse"
        );

		eingabe.addEventListener("input", function() {

			var suchtext = eingabe.value.trim().toLowerCase();

			ergebnisse.innerHTML = "";

			if (suchtext.length < 2) return;

			// Gemeinde- und Herrschaftsfilter zurücksetzen

			var gemeindeFilter =
				document.getElementById("gemeindeFilter");

			var herrschaftFilter =
				document.getElementById("herrschaftFilter");

			var filterGeaendert = false;

			if (gemeindeFilter && gemeindeFilter.value !== "") {

				gemeindeFilter.value = "";
				filterGeaendert = true;

			}

			if (herrschaftFilter && herrschaftFilter.value !== "") {

				herrschaftFilter.value = "";
				filterGeaendert = true;

			}

			// Gemeinsame Filterfunktion einmal ausführen
			if (filterGeaendert) {

				hausFilterAnwenden();

			}

			// Häuser nach Namen und historischen Bezeichnungen durchsuchen
			var treffer = hausMarkerListe.filter(function(eintrag) {

				var haus = eintrag.haus;

				var hausname = String(
					haus.hausname || ""
				).toLowerCase();

				var historischeNamen = String(
					haus.historische_bezeichnungen || ""
				).toLowerCase();

				return hausname.includes(suchtext) ||
					   historischeNamen.includes(suchtext);
			});

			if (treffer.length === 0) {
				ergebnisse.innerHTML = "<div>Kein Haus gefunden</div>";
				return;
			}

			// Suchergebnisse anzeigen
			treffer.forEach(function(eintrag) {

				var haus = eintrag.haus;
				var marker = eintrag.marker;

				var zeile = document.createElement("div");

				var anzeigeName = haus.hausname || haus.adresse || "Unbekannt";

				var anzeigeZusatz =
					HAUS_SUCHE_ANZEIGEVARIANTE === 2
						? haus.gemeinde
						: haus.historische_bezeichnungen;

				zeile.textContent =
					anzeigeName +
					(anzeigeZusatz ? " – " + anzeigeZusatz : "");

				zeile.addEventListener("click", function() {

					// Haus mittig in der Karte positionieren
					karte.flyTo(marker.getLatLng(), 17, {
						animate: true,
						duration: 0.8
					});

					// Popup nach Abschluss des Zooms öffnen
					karte.once("moveend", function() {
						marker.openPopup();
					});

					eingabe.value = haus.hausname || "";
					ergebnisse.innerHTML = "";
				});

				ergebnisse.appendChild(zeile);
			});
		});
        return container;
    }
});

karte.addControl(new HausSucheControl());
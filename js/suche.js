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

			var herrschaftEingabe =
				document.getElementById("herrschaftSucheEingabe");

			var herrschaftErgebnisse =
				document.getElementById("herrschaftSucheErgebnisse");

			var filterGeaendert = false;

			// Gemeindefilter zurücksetzen
			if (gemeindeFilter && gemeindeFilter.value !== "") {

				gemeindeFilter.value = "";
				filterGeaendert = true;

			}

			// Herrschaftsfilter zurücksetzen
			if (herrschaftSuchfilter !== "") {

				herrschaftSuchfilter = "";
				herrschaftExakt = false;
				filterGeaendert = true;

			}

			// Herrschaftssuche leeren
			if (herrschaftEingabe) {

				herrschaftEingabe.value = "";

			}

			if (herrschaftErgebnisse) {

				herrschaftErgebnisse.innerHTML = "";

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

// karte.addControl(new HausSucheControl());

// --------------------------------
// Suche nach Herrschaften und Ämtern
// --------------------------------

var HerrschaftSucheControl = L.Control.extend({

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

                <label for="herrschaftSucheEingabe"
                       class="such-symbol"
                       title="Herrschaft oder Amt suchen">
                    🏰
                </label>

                <input
                    type="text"
                    id="herrschaftSucheEingabe"
                    placeholder="Herrschaft/Amt suchen..."
                    aria-label="Herrschaft oder Amt suchen"
                >

            </div>

            <div
                id="herrschaftSucheErgebnisse"
                class="haus-suche-ergebnisse">
            </div>

        `;

        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);

        var eingabe = container.querySelector("input");

        var ergebnisse = container.querySelector(
            "#herrschaftSucheErgebnisse"
        );

        eingabe.addEventListener("input", function() {

            var suchtext =
                eingabe.value.trim().toLowerCase();

            ergebnisse.innerHTML = "";

            // Filter bei weniger als zwei Zeichen aufheben
            if (suchtext.length < 2) {

                if (herrschaftSuchfilter !== "") {

                    herrschaftSuchfilter = "";
                    herrschaftExakt = false;

                    hausFilterAnwenden();

                }

                return;

            }

            // Herrschaften und Ämter ermitteln
            // Mehrfacheinträge entfernen
            var treffer = [...new Set(

                hausMarkerListe
                    .map(eintrag =>
                        String(
                            eintrag.haus.herrschaft_amt || ""
                        ).trim()
                    )
                    .filter(wert =>
                        wert !== "" &&
                        wert.toLowerCase().includes(suchtext)
                    )

            )].sort((a, b) => a.localeCompare(b, "de"));

            // Keine Treffer
            if (treffer.length === 0) {

                ergebnisse.innerHTML =
                    "<div>Keine Herrschaft gefunden</div>";

                return;

            }
			// Gemeindefilter auf "Alle Gemeinden" zurücksetzen
			var gemeindeFilter =
				document.getElementById("gemeindeFilter");

			if (gemeindeFilter && gemeindeFilter.value !== "") {

				gemeindeFilter.value = "";

				herrschaftSuchfilter = "";
				herrschaftExakt = false;

				hausFilterAnwenden();

			}
            // Alle gefundenen Herrschaften anzeigen
            if (treffer.length > 1) {

                var alleZeile =
                    document.createElement("div");

                alleZeile.textContent =
                    "Alle Treffer anzeigen (" +
                    treffer.length + ")";

                alleZeile.style.fontWeight = "bold";
                alleZeile.style.background = "#eeeeee";

                alleZeile.addEventListener("click", function() {

                    herrschaftSuchfilter = suchtext;
                    herrschaftExakt = false;

                    ergebnisse.innerHTML = "";

                    hausFilterAnwenden();

                });

                ergebnisse.appendChild(alleZeile);

            }

            // Einzelne Herrschaften und Ämter anzeigen
            treffer.forEach(function(herrschaft) {

                var zeile = document.createElement("div");

                zeile.textContent = herrschaft;

                zeile.addEventListener("click", function() {

                    herrschaftSuchfilter =
                        herrschaft.toLowerCase();

                    herrschaftExakt = true;

                    eingabe.value = herrschaft;

                    ergebnisse.innerHTML = "";

                    hausFilterAnwenden();

                });

                ergebnisse.appendChild(zeile);

            });

        });

        return container;

    }

});
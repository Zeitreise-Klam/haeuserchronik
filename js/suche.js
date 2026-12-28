// --------------------------------
// Suche nach Hausnamen und historischen Bezeichnungen
// --------------------------------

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
            <input
                type="text"
                id="hausSucheEingabe"
                placeholder="Hausname oder historische Bezeichnung..."
            >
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

			// Gemeindefilter auf "Alle Gemeinden" zurücksetzen
			var gemeindeFilter = document.getElementById("gemeindeFilter");

			if (gemeindeFilter && gemeindeFilter.value !== "") {
				gemeindeFilter.value = "";
				gemeindeFilter.dispatchEvent(new Event("change"));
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

				zeile.textContent =
					(haus.hausname || haus.adresse || "Unbekannt") +
					(haus.historische_bezeichnungen
						? " – " + haus.historische_bezeichnungen
						: "");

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
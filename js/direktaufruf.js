
// --------------------------------
// Direktaufruf eines Hauses über die Haus-ID
// --------------------------------

var direktaufrufDatenGeladen = false;
var direktaufrufFreigegeben = false;
var direktaufrufAusgefuehrt = false;


// Hausdaten sind vollständig geladen
function direktaufrufDatenBereit() {
    direktaufrufDatenGeladen = true;
    pruefeHausDirektaufruf();
}


// Passwort wurde erfolgreich eingegeben
function direktaufrufFreigeben() {
    direktaufrufFreigegeben = true;
    pruefeHausDirektaufruf();
}


// Prüfen, ob beide Voraussetzungen erfüllt sind
function pruefeHausDirektaufruf() {

    if (!direktaufrufDatenGeladen ||
        !direktaufrufFreigegeben ||
        direktaufrufAusgefuehrt) {
        return;
    }

    var parameter = new URLSearchParams(
        window.location.search
    );

    var hausId = parameter.get("haus");

    if (!hausId) return;

    // Haus anhand der ID suchen
    var eintrag = hausMarkerListe.find(function(eintrag) {
        return String(eintrag.haus.haus_id).trim() ===
               hausId.trim();
    });

    if (!eintrag) {
        console.warn("Haus-ID nicht gefunden:", hausId);
        return;
    }

    direktaufrufAusgefuehrt = true;

    var marker = eintrag.marker;

    // Karte auf das gesuchte Haus zentrieren
    karte.flyTo(marker.getLatLng(), 17, {
        animate: true,
        duration: 0.8
    });

    // Popup nach Abschluss der Bewegung öffnen
    karte.once("moveend", function() {
        marker.openPopup();
    });
}

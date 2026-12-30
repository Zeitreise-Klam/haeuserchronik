
// --------------------------------
// PDF erstellen
// --------------------------------

async function erstellePDF(button) {

    var inhalt = button.parentElement.querySelector(".pdf-inhalt");

    if (!inhalt || !window.jspdf) {
        console.error("PDF-Inhalt oder jsPDF nicht gefunden.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");

    const breite = 210;
    const hoehe = 297;
    const rand = 18;
    const nutzBreite = breite - 2 * rand;

    var y = 30;

    // --------------------------------
    // Kopfzeile
    // --------------------------------

    function kopfzeile() {

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor(0, 0, 0);

        pdf.text(
            "DIGITALE HÄUSERCHRONIK",
            rand,
            13
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);

        var datum = new Date().toLocaleDateString("de-AT");

        pdf.text(
            datum,
            breite - rand,
            13,
            { align: "right" }
        );

        pdf.setDrawColor(160);
        pdf.line(rand, 18, breite - rand, 18);
    }

    // Neue Seite
    function neueSeite() {
        pdf.addPage();
        y = 30;
        kopfzeile();
    }

    // Platz prüfen
    function platzPruefen(bedarf) {
        if (y + bedarf > hoehe - 22) {
            neueSeite();
        }
    }

    // Text ausgeben
    function textAusgeben(text, x, maxBreite, groesse, fett) {

        pdf.setFont("helvetica", fett ? "bold" : "normal");
        pdf.setFontSize(groesse);

        var zeilen = pdf.splitTextToSize(
            String(text),
            maxBreite
        );

        pdf.text(zeilen, x, y);
        y += zeilen.length * (groesse * 0.42) + 2;
    }

    // --------------------------------
    // Tabellenzelle mit Hyperlink ausgeben
    // --------------------------------

    function zellenTextAusgeben(
        zelle, textZeilen, x, textStart, zeilenAbstand
    ) {

        var linkElement = zelle.querySelector("a");

        var gesamtText = zelle.textContent
            .trim()
            .replace(/\s+/g, " ");

        var linkText = linkElement
            ? linkElement.textContent.trim().replace(/\s+/g, " ")
            : "";

        var zielURL = linkElement
            ? linkElement.href
            : "";

        var linkStart = linkText
            ? gesamtText.indexOf(linkText)
            : -1;

        var linkEnde = linkStart + linkText.length;

        var position = 0;

        textZeilen.forEach(function(textZeile, nr) {

            var zeilenY = textStart + nr * zeilenAbstand;

            var zeilenStart = gesamtText.indexOf(
                textZeile,
                position
            );

            if (zeilenStart < 0) {
                zeilenStart = position;
            }

            var zeilenEnde = zeilenStart + textZeile.length;

            position = zeilenEnde;

            // Kein Hyperlink in dieser Zeile
            if (
                linkStart < 0 ||
                !/^https?:\/\//i.test(zielURL) ||
                zeilenEnde <= linkStart ||
                zeilenStart >= linkEnde
            ) {

                pdf.setTextColor(0, 0, 0);

                pdf.text(
                    textZeile,
                    x,
                    zeilenY,
                    { baseline: "middle" }
                );

                return;
            }

            // Zeile in normalen Text und Link aufteilen
            var von = Math.max(0, linkStart - zeilenStart);
            var bis = Math.min(
                textZeile.length,
                linkEnde - zeilenStart
            );

            var textVorLink = textZeile.substring(0, von);
            var textMitLink = textZeile.substring(von, bis);
            var textNachLink = textZeile.substring(bis);

            var textX = x;

            // Normaler Text vor dem Link
            pdf.setTextColor(0, 0, 0);

            if (textVorLink) {

                pdf.text(
                    textVorLink,
                    textX,
                    zeilenY,
                    { baseline: "middle" }
                );

                textX += pdf.getTextWidth(textVorLink);
            }

            // Ausschließlich den Linktext blau ausgeben
            if (textMitLink) {

                pdf.setTextColor(0, 0, 200);

                pdf.text(
                    textMitLink,
                    textX,
                    zeilenY,
                    { baseline: "middle" }
                );

                var linkBreite = pdf.getTextWidth(textMitLink);

                // Unterstreichung
                pdf.setDrawColor(0, 0, 200);

                pdf.line(
                    textX,
                    zeilenY + 1.5,
                    textX + linkBreite,
                    zeilenY + 1.5
                );

                // Anklickbarer PDF-Link
                pdf.link(
                    textX,
                    zeilenY - 1.7,
                    linkBreite,
                    3.4,
                    { url: zielURL }
                );

                textX += linkBreite;
            }

            // Normaler Text nach dem Link
            pdf.setTextColor(0, 0, 0);

            if (textNachLink) {

                pdf.text(
                    textNachLink,
                    textX,
                    zeilenY,
                    { baseline: "middle" }
                );
            }
        });

        pdf.setTextColor(0, 0, 0);
        pdf.setDrawColor(190);
    }

    // --------------------------------
    // Tabellen ausgeben
    // --------------------------------

    function tabelleAusgeben(tabelle) {

        var zeilen = Array.from(tabelle.rows);

        if (!zeilen.length) return;

        var spalten = zeilen[0].cells.length;
        var spaltenBreiten;

        if (tabelle.id === "quellenTabelle") {
            spaltenBreiten = [35, 115, 24];
        } else {
            spaltenBreiten = spalten === 3
                ? [20, 130, 24]
                : [48, 126];
        }

        zeilen.forEach(function(zeile, index) {

            var zellen = Array.from(zeile.cells).map(function(zelle) {
                return zelle.textContent.trim().replace(/\s+/g, " ");
            });

            pdf.setFontSize(8);

            var umbruch = zellen.map(function(wert, i) {

                pdf.setFont(
                    "helvetica",
                    index === 0 && zeile.cells[i].tagName === "TH"
                        ? "bold"
                        : "normal"
                );

                return pdf.splitTextToSize(
                    wert,
                    spaltenBreiten[i] - 4
                );
            });

            var maxZeilen = Math.max(
                ...umbruch.map(function(a) {
                    return a.length;
                })
            );

            var zeilenAbstand = 3.4;
            var zellenHoehe = maxZeilen * zeilenAbstand + 2;

            platzPruefen(zellenHoehe);

            pdf.setFontSize(8);

            var x = rand;

            zellen.forEach(function(wert, i) {

                if (index === 0 && zeile.cells[i].tagName === "TH") {

                    pdf.setFillColor(235, 235, 235);

                    pdf.rect(
                        x,
                        y - 3.5,
                        spaltenBreiten[i],
                        zellenHoehe,
                        "F"
                    );

                    pdf.setFont("helvetica", "bold");

                } else {

                    pdf.setFont("helvetica", "normal");
                }

                pdf.setDrawColor(190);

                pdf.rect(
                    x,
                    y - 3.5,
                    spaltenBreiten[i],
                    zellenHoehe
                );

                var textHoehe = umbruch[i].length * zeilenAbstand;

                var textStart =
                    y - 3.5 +
                    (zellenHoehe - textHoehe) / 2 + 2;

                // Zelleninhalt einschließlich Hyperlink
                zellenTextAusgeben(
                    zeile.cells[i],
                    umbruch[i],
                    x + 2,
                    textStart,
                    zeilenAbstand
                );

                x += spaltenBreiten[i];
            });

            y += zellenHoehe;
        });

        y += 5;
    }

    // --------------------------------
    // Überschrift Hausdaten
    // --------------------------------

    function hausdatenUeberschrift(element) {

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.setTextColor(31, 90, 148);

        pdf.text("Hausdaten", rand, y);

        if (String(element?.parentElement?.querySelector("h4")?.textContent || "")
            .toLowerCase().includes("haus existiert nicht mehr")) {

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(176, 0, 0);

            pdf.text(
                "Haus existiert nicht mehr",
                rand + 48,
                y
            );
        }

        pdf.setTextColor(0, 0, 0);
        y += 5;
    }

    // --------------------------------
    // Bilder aus dem Popup übernehmen
    // --------------------------------

    async function bilderAusgeben(container) {

        var bilder = Array.from(container.querySelectorAll("img"));

        if (!bilder.length) return;

        var x = rand;
        var bildBreite = bilder.length > 1 ? 82 : 120;
        var abstand = 7;

        for (const bild of bilder) {

            if (!bild.complete) {
                await new Promise(function(resolve) {
                    bild.onload = resolve;
                    bild.onerror = resolve;
                });
            }

            if (!bild.naturalWidth) continue;

            var faktor = Math.min(
                bildBreite / bild.naturalWidth,
                48 / bild.naturalHeight
            );

            var w = bild.naturalWidth * faktor;
            var h = bild.naturalHeight * faktor;

            platzPruefen(h + 8);

            var canvas = document.createElement("canvas");

            canvas.width = bild.naturalWidth;
            canvas.height = bild.naturalHeight;

            var ctx = canvas.getContext("2d");
            ctx.drawImage(bild, 0, 0);

            var daten = canvas.toDataURL("image/jpeg", 0.9);

            pdf.addImage(daten, "JPEG", x, y, w, h);

            x += bildBreite + abstand;
        }

        y += 55;
    }

    // --------------------------------
    // PDF-Inhalt erstellen
    // --------------------------------

    try {

        kopfzeile();

        // Titel
        var titel = inhalt.querySelector("h3");

        if (titel) {

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(15);

            var titelZeilen = pdf.splitTextToSize(
                titel.textContent.trim(),
                nutzBreite
            );

            pdf.text(titelZeilen, rand, y);

            y += titelZeilen.length * 7 + 5;
        }

        // Inhalt in ursprünglicher Reihenfolge verarbeiten
        for (const element of Array.from(inhalt.children)) {

            // Hausdaten-Überschrift im DIV
            if (
                element.tagName === "DIV" &&
                element.querySelector("h4")
            ) {

                platzPruefen(12);

                y += 2;

                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(11);
                pdf.setTextColor(31, 90, 148);

                pdf.text(
                    element.querySelector("h4").textContent.trim(),
                    rand,
                    y
                );

                y += 5;
            }

            // Bilder
            else if (element.tagName === "DIV") {

                await bilderAusgeben(element);
            }

            // Überschriften
            else if (element.tagName === "H4") {

                platzPruefen(12);

                y += 2;

                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(11);
                pdf.setTextColor(31, 90, 148);

                pdf.text(
                    element.textContent.trim(),
                    rand,
                    y
                );

                y += 5;
            }

            // Tabellen
            else if (element.tagName === "TABLE") {

                tabelleAusgeben(element);
            }

            // Trennlinien
            else if (element.tagName === "HR") {

                y += 2;

                pdf.setDrawColor(180);
                pdf.line(rand, y, breite - rand, y);

                y += 5;
            }
        }

        // --------------------------------
        // Abkürzungen
        // --------------------------------

        var eintraege = Object.entries(abkuerzungen);

        var abkLinks = eintraege.slice(
            0,
            Math.ceil(eintraege.length / 2)
        );

        var abkRechts = eintraege.slice(
            Math.ceil(eintraege.length / 2)
        );

        var abkZeilen = Math.max(
            abkLinks.length,
            abkRechts.length
        );

        var abkHoehe = 7 + abkZeilen * 4;

        if (y + abkHoehe > hoehe - 22) {
            neueSeite();
        }

        // Fixwert 12 ändern, falls zu weit oben oder unten
        y = hoehe - 12 - abkHoehe;

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(0, 0, 0);

        pdf.text("Abkürzungen", rand, y);

        y += 5;

        pdf.setFontSize(7.5);

        for (var i = 0; i < abkZeilen; i++) {

            if (abkLinks[i]) {

                pdf.setFont("helvetica", "bold");
                pdf.text(abkLinks[i][0], rand, y);

                pdf.setFont("helvetica", "normal");
                pdf.text(abkLinks[i][1], rand + 12, y);
            }

            if (abkRechts[i]) {

                pdf.setFont("helvetica", "bold");
                pdf.text(abkRechts[i][0], rand + 100, y);

                pdf.setFont("helvetica", "normal");
                pdf.text(abkRechts[i][1], rand + 112, y);
            }

            y += 4;
        }

        // --------------------------------
        // Fußzeile auf allen Seiten
        // --------------------------------

        var seiten = pdf.internal.getNumberOfPages();

        for (var i = 1; i <= seiten; i++) {

            pdf.setPage(i);

            pdf.setDrawColor(160);

            pdf.line(
                rand,
                hoehe - 15,
                breite - rand,
                hoehe - 15
            );

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(0, 0, 0);

            // Links
            pdf.text(
                "Digitale Häuserchronik – " + versionsnummer,
                rand,
                hoehe - 9
            );

            // Mittig
            pdf.text(
                "© Wolfgang Kampelmüller",
                breite / 2,
                hoehe - 9,
                { align: "center" }
            );

            // Rechts
            pdf.text(
                "Seite " + i + " von " + seiten,
                breite - rand,
                hoehe - 9,
                { align: "right" }
            );
        }

        // --------------------------------
        // PDF speichern
        // --------------------------------

        var hausId = inhalt.dataset.hausId || "Hauschronik";

        pdf.save(hausId + ".pdf");

    } catch (fehler) {

        console.error("PDF-Fehler:", fehler);

        alert("Fehler bei der PDF-Erstellung. Bitte Konsole prüfen.");
    }
}

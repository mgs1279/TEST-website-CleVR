# TEST-website-CleVR

Testontwerp voor een vernieuwde, verkoopgerichte versie van clevr.net.

## Pagina's
- `index.html` home
- `ggz.html` VR-behandeling in de GGZ
- `training.html` forensische zorg, agressie en professionele training
- `onderzoek.html` wetenschappelijk bewijs
- `publicaties.html` doorzoekbare bibliotheek van alle publicaties (gegevens in `assets/publicaties-data.js`)
- `over-ons.html` verhaal, tijdlijn en partners
- `nieuws.html` nieuws en media (met filter)
- `vacatures.html` werken bij CleVR
- `contact.html` demo-aanvraag (Netlify Forms) en contactgegevens
- `bedankt.html` en `404.html`

## Opbouw
- `assets/style.css` alle opmaak, gedeeld door alle pagina's
- `assets/main.js` mobiel menu, nieuwsfilter en formulier
- `img/` foto's, zie `img/README.md` voor welke bestanden nodig zijn

Geen build-stap: Netlify publiceert de map zoals hij is. Elke wijziging op `main` gaat automatisch live.
Het demo-formulier werkt via Netlify Forms: aanvragen verschijnen in Netlify onder **Forms**.

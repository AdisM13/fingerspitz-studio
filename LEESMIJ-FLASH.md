# Flashcollectie

De gepubliceerde site leest de actuele ontwerpen uit `flash.json`. Wanneer de HTML rechtstreeks als bestand wordt geopend, kunnen browsers dat bestand niet ophalen. Daarom tonen beide flashpagina's dan een lokale momentopname, met een melding dat de beschikbaarheid op de live site moet worden nagekeken.

Na een wijziging van `flash.json` kan de lokale momentopname worden bijgewerkt met `node tools/update-flash-preview.cjs`. Dit verandert de live collectie niet. Test de pagina's en verwijzingen met `node --test tests/site.test.cjs`.

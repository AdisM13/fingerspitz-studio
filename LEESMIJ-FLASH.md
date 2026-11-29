# Flashcollectie

De gepubliceerde site leest de actuele ontwerpen uit `flash.json`. Wanneer de HTML rechtstreeks als bestand wordt geopend, kunnen browsers dat bestand niet ophalen. Daarom tonen beide flashpagina's dan een lokale momentopname, met een melding dat de beschikbaarheid op de live site moet worden nagekeken.

Na een wijziging van `flash.json` kan de lokale momentopname worden bijgewerkt met `node tools/update-flash-preview.cjs`. Dit verandert de live collectie niet. Test de pagina's en verwijzingen met `node --test tests/site.test.cjs`.

## Beheerpaneel activeren

Het paneel in `admin/` is lokaal voorbereid met Decap CMS en GitHub-aanmelding. Bij het rechtstreeks openen van `admin/index.html` verschijnt een toelichting: aanmelden en bewerken werken pas op de Netlify-site na het publiceren van deze bestanden én de onderstaande instellingen. De openbare configuratie bevat geen wachtwoorden of geheime sleutels. GitHub controleert wie schrijfrechten heeft; het verbergen van de URL of knoppen is geen beveiliging.

1. Controleer in GitHub alle personen, teams en apps met schrijfrechten voor de repository en verwijder ongewenste toegang. Geef uitsluitend Adis en Melissa toegang, ieder met een eigen account. Schakel tweestapsverificatie in. Let op: schrijfrechten geven toegang tot de gehele repository, niet alleen de flashcollectie.
2. Maak volgens [de Netlify-documentatie](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/) een GitHub OAuth-app en stel die als GitHub-provider in voor deze Netlify-site. De callback is `https://api.netlify.com/auth/done`. Bewaar het client secret uitsluitend in de daarvoor bedoelde Netlify-instellingen, nooit in deze bestanden of in chat.
3. Publiceer de voorbereide code alleen wanneer de sitebeheerder daarvoor toestemming geeft. Ga daarna naar `/admin/` op de Netlify-site en meld je aan met een account met schrijfrechten. Toevoegen, verwijderen en ordenen gebeurt in de flashcollectie; opslaan schrijft naar `main` en kan een nieuwe Netlify-deploy starten.
4. Controleer na configuratie met een ander account zonder schrijfrechten dat opslaan wordt geweigerd. Test ook het toevoegen, verwijderen en opnieuw laden van een fictief ontwerp met beide toegestane accounts, en controleer dat de live pagina's na de deploy bijwerken. Deze controles zijn nog niet uitgevoerd.

De pagina en configuratie zijn openbaar leesbaar. Een ingelogde persoon kan diens eigen sessie in de eigen browser inspecteren; bescherm die sessie en log uit op gedeelde apparaten. Wachtwoorden en geheime OAuth-sleutels horen niet in de websitebestanden.

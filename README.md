# Estudi

Eina web d'estudi per als fills. Funciona al navegador, sense instal·lació ni servidor, i està pensada per allotjar-se a **GitHub Pages**.

De moment inclou:

- **Francès · Present d'indicatiu**: l'app pregunta la conjugació (je, tu, il/elle/on, nous, vous, ils/elles) i corregeix la resposta.
- Menú de **configuració** per triar els verbs, preguntar totes les persones o només una, i ignorar o no els accents.
- Resultat final amb els errors i opció de **repetir només els errors**.
- La configuració es desa al navegador (`localStorage`).

## Estructura

```
index.html            Pàgina principal (carrega els scripts)
css/style.css         Estils
js/core.js            Motor: registre de matèries/temes i tipus d'exercici
js/app.js             Interfície (inici, configuració, pràctica, resultat)
js/data/*.js          Continguts: un arxiu per tema
```

## Afegir contingut

**Més verbs**: obre `js/data/frances-present.js` i afegeix una línia a `verbs`:

```js
{ inf: 'écrire', ca: 'escriure', forms: ['écris','écris','écrit','écrivons','écrivez','écrivent'] }
```

**Nou tema o nova matèria** (p. ex. francès, passat compost; anglès, present simple):

1. Còpia `js/data/frances-present.js` i canvia `id`, `subject`, `title`, `persons` i `verbs`.
2. Afegeix el `<script>` nou a `index.html`, sota el comentari de continguts.

Les matèries i els temes apareixen sols als desplegables.

**Nou tipus d'exercici** (vocabulari, ortografia, taules de multiplicar…): afegeix un constructor a `js/core.js`, al costat de `conjugation`. Només ha de retornar un tema amb `items` i una funció `makeQuestions(item, opts)` que generi preguntes `{title, hint, before, after, answer}`. La interfície no s'ha de tocar.

## Icona

La capçalera i el favicon carreguen la icona de https://albertsaragossa.github.io/icons/estudi.svg. Cal penjar-hi un fitxer amb aquest nom (o canviar-lo a `index.html`).

## Publicar a GitHub Pages

1. Crea un repositori (p. ex. `estudi`) i puja-hi tots els arxius.
2. A *Settings → Pages*, tria la branca `main` i la carpeta `/ (root)`.
3. L'app quedarà a `https://albertsaragossa.github.io/estudi/`.

## Autoria

Albert Saragossa Alòs

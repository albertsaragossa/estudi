# Estudi

Eina web d'estudi per als fills. Funciona al navegador, sense instal·lació ni servidor, i està pensada per allotjar-se a **GitHub Pages**.

## Matèries i continguts

- **Francès · Present d'indicatiu**: l'app pregunta la conjugació (je, tu, il/elle/on, nous, vous, ils/elles) i corregeix la resposta.
- **Matemàtiques · Taules de multiplicar**: preguntes del tipus `7 × 8 =`.

## Com funciona

1. **Matèries**: pantalla d'inici amb un botó per matèria.
2. **Temes de la matèria**: cada tema té el botó *Començar* i el botó ⚙ de configuració, que és propi del tema.
3. **Configuració**: tria quins elements es practiquen (verbs, taules…), la **quantitat de preguntes** (5, 10, 15, 20, 30, 50 o totes) i les opcions pròpies del tema:
   - Francès: preguntar totes les persones o només una, ignorar accents.
   - Taules: multiplicar fins a quin número, barrejar l'ordre dels factors.
4. **Pràctica**: la tecla **Intro** valida la resposta i, un cop corregida, passa a la pregunta següent.
5. **Resultat**: puntuació, llista d'errors i opció de repetir només els errors.

La configuració es desa al navegador (`localStorage`).

## Estructura

```
index.html                         Pàgina principal (carrega els scripts)
css/style.css                      Estils
js/core.js                         Motor: registre de matèries/temes i tipus d'exercici
js/app.js                          Interfície (matèries, temes, configuració, pràctica, resultat)
js/data/frances-present.js         Contingut: verbs en francès
js/data/matematiques-taules.js     Contingut: taules de multiplicar
```

## Afegir contingut

**Més verbs**: a `js/data/frances-present.js` afegeix una línia a `verbs`:

```js
{ inf: 'écrire', ca: 'escriure', forms: ['écris','écris','écrit','écrivons','écrivez','écrivent'] }
```

Amb `base: true` surt marcat per defecte a la configuració.

**Nou tema d'una matèria existent** (p. ex. francès, passat compost): copia l'arxiu de dades més semblant, canvia `id`, `title` i les dades, i afegeix-hi el `<script>` a `index.html`.

**Nova matèria**: igual que l'anterior, amb un `subject` nou i, opcionalment, una icona amb `Estudi.subjectIcon('Anglès', '🇬🇧')`. La matèria apareix sola a la pantalla d'inici.

**Nou tipus d'exercici** (vocabulari, ortografia, divisions…): afegeix un constructor a `js/core.js`, al costat de `conjugation` i `multiplication`. Ha de retornar un tema amb `items`, `settings` (opcions pròpies, de tipus `toggle` o `number`) i una funció `makeQuestions(item, opts)` que generi preguntes `{title, hint, before, after, answer}`. La interfície no s'ha de tocar.

## Icona

La capçalera i el favicon carreguen la icona de https://albertsaragossa.github.io/icons/estudi.svg.

## Publicar a GitHub Pages

1. Crea un repositori (p. ex. `estudi`) i puja-hi tots els arxius.
2. A *Settings → Pages*, tria la branca `main` i la carpeta `/ (root)`.
3. L'app quedarà a `https://albertsaragossa.github.io/estudi/`.

## Autoria

Albert Saragossa Alòs

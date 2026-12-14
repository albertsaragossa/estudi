/* Motor d'Estudi: registre de matèries/temes i constructors de tipus d'exercici.
   Un "tema" és:
     {id, subject, title, itemsLabel, items:[{id,label,hint,default}],
      settings:[{key,label,type:'toggle'|'number',min,max,default}],
      makeQuestions(item, opts) -> [{title,hint,before,after,answer,strip?,inputmode?}]}
   La quantitat de preguntes i la selecció d'elements són comunes a tots els temes. */
window.Estudi = {
  topics: [],
  icons: {},
  add(topic) { this.topics.push(topic); },
  subjectIcon(subject, emoji) { this.icons[subject] = emoji; },

  /* Tipus: conjugació de verbs */
  conjugation({ id, subject, title, persons, verbs }) {
    return {
      id, subject, title, itemsLabel: 'Verbs',
      items: verbs.map(v => ({ id: v.inf, label: v.inf, hint: v.ca, default: !!v.base, forms: v.forms })),
      settings: [
        { key: 'allPersons', type: 'toggle', label: 'Preguntar totes les persones de cada verb', default: true },
        { key: 'ignoreAccents', type: 'toggle', label: 'Ignorar els accents', default: false }
      ],
      makeQuestions(item, opts) {
        const idx = opts.allPersons ? persons.map((_, i) => i)
                                    : [Math.floor(Math.random() * persons.length)];
        return idx.map(i => {
          const form = item.forms[i];
          let pron = persons[i];
          if (pron === 'je' && /^[aeiouhàâéèêëîïôù]/i.test(form)) pron = "j'";
          return { title: item.label, hint: item.hint, before: pron, after: '', answer: form,
                   strip: persons.concat(["j'"]) };
        });
      }
    };
  },

  /* Tipus: taules de multiplicar */
  multiplication({ id, subject, title, numbers, defaults }) {
    return {
      id, subject, title, itemsLabel: 'Taules',
      items: numbers.map(n => ({ id: String(n), n, label: 'Taula del ' + n, hint: '',
                                  default: defaults.includes(n) })),
      settings: [
        { key: 'maxMult', type: 'number', label: 'Multiplicar fins a', min: 1, max: 20, default: 10 },
        { key: 'swap', type: 'toggle', label: "Barrejar l'ordre dels factors (3 × 7 o 7 × 3)", default: false }
      ],
      makeQuestions(item, opts) {
        const out = [];
        for (let m = 1; m <= (opts.maxMult || 10); m++) {
          const flip = opts.swap && Math.random() < 0.5;
          const [a, b] = flip ? [m, item.n] : [item.n, m];
          out.push({ title: item.label, hint: '', before: `${a} × ${b} =`, after: '',
                     answer: String(item.n * m), inputmode: 'numeric' });
        }
        return out;
      }
    };
  }
};

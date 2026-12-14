/* Motor d'Estudi: registre de continguts i constructors de tipus d'exercici.
   Un "tema" és: {id, subject, title, itemsLabel, items:[{id,label,hint,default}], makeQuestions(item, opts)}
   i makeQuestions retorna preguntes {title, hint, before, after, answer}. */
window.Estudi = {
  topics: [],
  add(topic) { this.topics.push(topic); },

  // Tipus d'exercici: conjugació de verbs
  conjugation({ id, subject, title, persons, verbs }) {
    return {
      id, subject, title, itemsLabel: 'Verbs',
      items: verbs.map(v => ({ id: v.inf, label: v.inf, hint: v.ca, default: !!v.base, forms: v.forms })),
      settings: [
        { key: 'allPersons', label: 'Preguntar totes les persones de cada verb', default: true }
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
  }
};

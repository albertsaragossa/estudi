/* Francès · Present d'indicatiu. Per afegir un verb: una línia més a "verbs".
   forms = je, tu, il/elle/on, nous, vous, ils/elles. base:true = marcat per defecte. */
Estudi.subjectIcon('Francès', '🇫🇷');
Estudi.add(Estudi.conjugation({
  id: 'fr-present',
  subject: 'Francès',
  title: "Present d'indicatiu",
  persons: ['je', 'tu', 'il/elle/on', 'nous', 'vous', 'ils/elles'],
  verbs: [
    // Marcats per defecte
    { inf: 'être',    ca: 'ser / estar', base: true, forms: ['suis','es','est','sommes','êtes','sont'] },
    { inf: 'vouloir', ca: 'voler',   base: true, forms: ['veux','veux','veut','voulons','voulez','veulent'] },
    { inf: 'faire',   ca: 'fer',     base: true, forms: ['fais','fais','fait','faisons','faites','font'] },
    { inf: 'visiter', ca: 'visitar', base: true, forms: ['visite','visites','visite','visitons','visitez','visitent'] },
    { inf: 'aller',   ca: 'anar',    base: true, forms: ['vais','vas','va','allons','allez','vont'] },
    { inf: 'voyager', ca: 'viatjar', base: true, forms: ['voyage','voyages','voyage','voyageons','voyagez','voyagent'] },
    // Disponibles a la configuració
    { inf: 'avoir',   ca: 'tenir / haver', forms: ['ai','as','a','avons','avez','ont'] },
    { inf: 'parler',  ca: 'parlar',  forms: ['parle','parles','parle','parlons','parlez','parlent'] },
    { inf: 'finir',   ca: 'acabar',  forms: ['finis','finis','finit','finissons','finissez','finissent'] },
    { inf: 'aimer',   ca: 'estimar / agradar', forms: ['aime','aimes','aime','aimons','aimez','aiment'] },
    { inf: 'habiter', ca: 'viure / habitar', forms: ['habite','habites','habite','habitons','habitez','habitent'] },
    { inf: 'manger',  ca: 'menjar',  forms: ['mange','manges','mange','mangeons','mangez','mangent'] },
    { inf: 'choisir', ca: 'triar',   forms: ['choisis','choisis','choisit','choisissons','choisissez','choisissent'] },
    { inf: 'prendre', ca: 'prendre', forms: ['prends','prends','prend','prenons','prenez','prennent'] },
    { inf: 'venir',   ca: 'venir',   forms: ['viens','viens','vient','venons','venez','viennent'] },
    { inf: 'partir',  ca: 'marxar',  forms: ['pars','pars','part','partons','partez','partent'] },
    { inf: 'pouvoir', ca: 'poder',   forms: ['peux','peux','peut','pouvons','pouvez','peuvent'] },
    { inf: 'devoir',  ca: 'haver de / deure', forms: ['dois','dois','doit','devons','devez','doivent'] },
    { inf: 'savoir',  ca: 'saber',   forms: ['sais','sais','sait','savons','savez','savent'] },
    { inf: 'voir',    ca: 'veure',   forms: ['vois','vois','voit','voyons','voyez','voient'] },
    { inf: 'dire',    ca: 'dir',     forms: ['dis','dis','dit','disons','dites','disent'] },
    { inf: 'mettre',  ca: 'posar',   forms: ['mets','mets','met','mettons','mettez','mettent'] },
    { inf: 'lire',    ca: 'llegir',  forms: ['lis','lis','lit','lisons','lisez','lisent'] }
  ]
}));

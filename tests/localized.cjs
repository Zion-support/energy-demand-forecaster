const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const root = join(__dirname, '..');
const locales = require('../scripts/locales.json');
const origin = 'https://ziontechgroup.com';
const base = '/energy-demand-forecaster/';
const files = { en: 'index.html', pt: 'index-pt-br.html', es: 'index-es.html', fr: 'index-fr.html', de: 'index-de.html' };
const routes = Object.fromEntries(Object.entries(files).map(([c,f]) => [c,base + (c === 'en' ? '' : f)]));
const originalLinks = [
  'https://github.com/Zion-support/energy-demand-forecaster',
  'https://github.com/Zion-support/zion-app-network',
  'https://zion-support.github.io/zion-app-network/',
  'https://ziontechgroup.com/',
  'https://ziontechgroup.com/ai-carbon-tracker/',
  'https://ziontechgroup.com/ai-energy-optimizer/',
  'https://ziontechgroup.com/ai-energy-utilities-suite/',
  'https://ziontechgroup.com/energy-sla-reporter/',
  'https://ziontechgroup.com/energy-usage-optimizer/',
  'https://ziontechgroup.com/green-cloud-picker/',
  'mailto:commercial@ziontechgroup.com',
  'mailto:commercial@ziontechgroup.com?subject=Energy%20Demand%20Forecaster%20Demo%20Request',
];
// Exact inclusion/coverage gates must be expressed in each native example,
// not inferred from the arithmetic or from the mere presence of two readings.
const independence = {
  en: ['distinct, non-overlapping loads', 'neither meter includes the other’s load',
    'complete meter coverage, aligned intervals and the same time zone', 'do not add a main meter reading to its submeter reading'],
  pt: ['cargas distintas e sem sobreposição', 'nenhum deles inclui a carga do outro',
    'cobertura completa dos medidores, intervalos alinhados e o mesmo fuso horário', 'não some a leitura de um medidor principal à de seu submedidor'],
  es: ['cargas distintas y sin solapamiento', 'ninguno incluye la carga del otro',
    'cobertura completa de los medidores, los intervalos alineados y el mismo huso horario', 'no sumes la lectura de un medidor principal a la de su submedidor'],
  fr: ['charges distinctes, sans chevauchement', 'aucun n’inclut la charge de l’autre',
    'couverture complète des compteurs, l’alignement des intervalles et le même fuseau horaire', 'n’additionnez pas le relevé d’un compteur principal à celui de son sous-compteur'],
  de: ['getrennte, sich nicht überschneidende Lasten', 'keiner umfasst die Last des anderen',
    'vollständige Zählerabdeckung, abgestimmte Intervalle und dieselbe Zeitzone', 'addieren Sie beispielsweise nicht den Messwert eines Hauptzählers und den seines Unterzählers'],
};
assert.deepEqual(Object.keys(locales), Object.keys(files));
for (const [code, file] of Object.entries(files)) {
  test('native static peak example in ' + code, () => {
    const s = readFileSync(join(root, file), 'utf8');
    const d = locales[code];
    const lang = code === 'pt' ? 'pt-BR' : code;
    assert.equal(d.lang, lang);
    assert.match(s, new RegExp('<html lang="' + lang + '">'));
    assert.ok(s.includes('<h1>Energy Demand Forecaster · '));
    assert.ok(s.includes('<link rel="canonical" href="' + origin + routes[code] + '">'));
    assert.equal((s.match(/rel="canonical"/g)||[]).length, 1);
    assert.equal((s.match(/rel="alternate"/g)||[]).length, 6);
    assert.ok(s.includes('<link rel="alternate" hreflang="x-default" href="' + origin + routes.en + '">'));
    for (const [other,route] of Object.entries(routes)) {
      const tag = other === 'pt' ? 'pt-BR' : other;
      assert.ok(s.includes('<link rel="alternate" hreflang="' + tag + '" href="' + origin + route + '">'));
      assert.ok(s.includes('href="' + route + '#peak-example" lang="' + tag + '" hreflang="' + tag + '"' +
        (other === code ? ' aria-current="page"' : '') + '>'));
    }
    assert.equal((s.match(/aria-current="page"/g)||[]).length, 1);
    assert.equal((s.match(/id="peak-example"/g)||[]).length, 1);
    assert.ok(s.includes('<h2 id="peak-example" tabindex="-1">'));
    assert.ok(s.includes('<h2 id="peak-example" tabindex="-1">' + d.example + '</h2>'));
    assert.equal((s.match(/<form\b|<script\b|<input\b/gi)||[]).length, 0);
    const hrefs = [...s.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
    for (const href of originalLinks) assert.ok(hrefs.includes(href), 'missing original link ' + href);
    const discovery = origin + (code === 'pt' ? '' : '/' + code) + '/discovery/#dq';
    assert.ok(s.includes('href="' + discovery + '" class="btn" hreflang="' + lang + '"'));
    assert.ok(s.includes('<tr><th scope="row">09:00</th><td>12 kW</td><td>4 kW</td><td>16 kW</td></tr>'));
    assert.ok(s.includes('<tr><th scope="row">11:00</th><td>6 kW</td><td>8 kW</td><td>14 kW</td></tr>'));
    assert.equal(Math.max(12+4,6+8),16);
    assert.equal(Math.max(12,6)+Math.max(4,8),20);
    assert.ok(d.decision.includes('16 kW') && d.decision.includes('20 kW'));
    assert.ok(s.includes(d.intro));
    assert.ok(s.includes(d.decision));
    assert.ok(s.includes(d.lead));
    const [distinct, notNested, aligned, noDoubleCount] = independence[code];
    assert.ok(d.intro.includes(distinct) && d.intro.includes(notNested));
    assert.ok(d.decision.includes(aligned) && d.decision.includes(noDoubleCount));
    const example = s.split('id="peak-example"')[1].split('</section>')[0];
    for (const required of independence[code]) assert.ok(example.includes(required), required);
  });
}

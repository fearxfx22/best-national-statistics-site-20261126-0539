/* NusaStat site logic — one job per page, driven by <body data-page>.
   Classic scripts, loaded after data.js and charts.js. No network calls:
   every figure comes from NUSA in data.js. */

(function () {
  var page = document.body.getAttribute('data-page') || 'home';

  /* Mobile menu toggle, on every page. */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.main-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* Mark the current page in the nav. */
  var here = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.classList.add('active');
  });

  function money(n) {
    return n.toLocaleString('en-US');
  }

  /* ---------- Home ---------- */
  if (page === 'home') {
    var kpiWrap = document.getElementById('kpi-grid');
    if (kpiWrap) {
      kpiWrap.innerHTML = NUSA.kpi.map(function (k) {
        return '<a class="kpi" href="' + k.page + '" style="text-decoration:none;display:block">'
          + '<div class="k-label">' + k.label + '</div>'
          + '<div class="k-value">' + k.value + '</div>'
          + '<div class="k-note">' + k.note + '</div>'
          + '<div class="k-source">Source: ' + k.source + '</div></a>';
      }).join('');
    }

    var growth = document.getElementById('growth-chart');
    if (growth) {
      growth.innerHTML = barChart(
        NUSA.economy.growthSeries.map(function (g) { return { label: String(g.year), value: g.value }; }),
        { label: 'Real GDP growth, Indonesia, 2020 to 2025', format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }

    var rel = document.getElementById('release-list');
    if (rel) {
      rel.innerHTML = NUSA.releases.map(function (r) {
        return '<li><div class="r-date">' + r.date + '</div>'
          + '<div class="r-title">' + r.title + '</div>'
          + '<div class="r-src">' + r.source + '</div></li>';
      }).join('');
    }

    var spot = document.getElementById('spotlight-body');
    if (spot) {
      spot.innerHTML = NUSA.population.provinces.slice(0, 5).map(function (p, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + p.name + '</td><td>' + p.island + '</td>'
          + '<td class="num">' + money(p.population) + '</td></tr>';
      }).join('');
    }

    /* Indicator finder: live search across the indicator index. */
    var input = document.getElementById('finder-input');
    var results = document.getElementById('finder-results');
    if (input && results) {
      var hint = document.getElementById('finder-hint');
      function runFinder() {
        var q = input.value.trim().toLowerCase();
        if (q.length < 2) {
          results.innerHTML = '';
          if (hint) hint.textContent = 'Try "inflation", "poverty", "wage", "exports" or a province name.';
          return;
        }
        var hits = NUSA.finder.filter(function (f) {
          return f.term.toLowerCase().indexOf(q) !== -1;
        }).slice(0, 8);
        if (hits.length === 0) {
          results.innerHTML = '<li><a href="methods.html"><span>No indicator matches "' + input.value + '".</span><span class="f-val">See sources</span></a></li>';
          if (hint) hint.textContent = '';
          return;
        }
        results.innerHTML = hits.map(function (f) {
          return '<li><a href="' + f.page + '"><span>' + f.term + '</span><span class="f-val">' + f.value + '</span></a></li>';
        }).join('');
        if (hint) hint.textContent = hits.length + ' indicator' + (hits.length > 1 ? 's' : '') + ' found — select one to open its page.';
      }
      input.addEventListener('input', runFinder);
      runFinder();
    }
  }

  /* ---------- Economy ---------- */
  if (page === 'economy') {
    var year = 2025;
    var yearBtns = document.querySelectorAll('[data-year]');
    var gdpEl = document.getElementById('stat-gdp');
    var growthEl = document.getElementById('stat-growth');
    var pcEl = document.getElementById('stat-percapita');
    var sectorBox = document.getElementById('sector-chart');
    var sectorLegend = document.getElementById('sector-legend');
    var expBox = document.getElementById('expenditure-chart');

    function renderYear(y) {
      year = y;
      var d = NUSA.economy.years[y];
      if (gdpEl) gdpEl.textContent = d.gdp;
      if (growthEl) growthEl.textContent = d.growth;
      if (pcEl) pcEl.textContent = d.perCapita + ' (' + d.perCapitaUsd + ')';
      var top = d.sectors.slice(0, 9);
      if (sectorBox) {
        sectorBox.innerHTML = donutChart(
          top.map(function (s) { return { name: s.name, value: s.share }; }),
          { label: 'GDP by sector, ' + y, centre: top[0].share.toFixed(1) + '%', centreSub: 'Manufacturing' }
        );
      }
      if (sectorLegend) {
        sectorLegend.innerHTML = donutLegend(top, function (s) {
          return s.share.toFixed(1) + '%' + (s.value ? ' · ' + s.value : '');
        });
      }
      if (expBox) {
        expBox.innerHTML = hBarChart(
          d.expenditure.map(function (e) { return { name: e.name, value: e.share }; }),
          { label: 'GDP by expenditure, ' + y, format: function (v) { return v.toFixed(1) + '%'; } }
        );
      }
      yearBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-year')) === y));
      });
      var note = document.getElementById('year-note');
      if (note) note.textContent = 'Showing ' + y + ' figures. Source: BPS, ' + y + '.';
    }

    yearBtns.forEach(function (b) {
      b.addEventListener('click', function () { renderYear(Number(b.getAttribute('data-year'))); });
    });
    renderYear(2025);

    var growthBox = document.getElementById('growth-chart-eco');
    if (growthBox) {
      growthBox.innerHTML = barChart(
        NUSA.economy.growthSeries.map(function (g) { return { label: String(g.year), value: g.value }; }),
        { label: 'Real GDP growth, Indonesia, 2020 to 2025', format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }

    var dest = document.getElementById('dest-body');
    if (dest) {
      dest.innerHTML = NUSA.economy.exportDestinations.map(function (d) {
        return '<tr><td>' + d.country + '</td><td class="num">' + d.value + '</td><td class="num">' + d.share + '</td></tr>';
      }).join('');
    }
  }

  /* ---------- Population ---------- */
  if (page === 'population') {
    var trend = document.getElementById('pop-trend');
    if (trend) {
      trend.innerHTML = lineChart(
        NUSA.population.trend.map(function (t) { return { label: t.label, value: t.value }; }),
        { label: 'Population of Indonesia, 2020 to 2025, millions', floor: 250, format: function (v) { return v.toFixed(1) + 'm'; } }
      );
    }
    var age = document.getElementById('age-chart');
    if (age) {
      age.innerHTML = hBarChart(
        NUSA.population.ageStructure.map(function (a) { return { name: a.group, value: a.share }; }),
        { label: 'Age structure, 2024', format: function (v) { return v.toFixed(1) + '%'; } }
      );
    }

    var tbody = document.getElementById('province-body');
    var count = document.getElementById('province-count');
    var chips = document.querySelectorAll('[data-island]');
    function renderProvinces(island) {
      var rows = NUSA.population.provinces.filter(function (p) {
        return island === 'All' || p.island === island;
      });
      if (tbody) {
        tbody.innerHTML = rows.map(function (p, i) {
          return '<tr><td>' + (i + 1) + '</td><td>' + p.name + '</td><td>' + p.island + '</td>'
            + '<td class="num">' + money(p.population) + '</td></tr>';
        }).join('');
      }
      if (count) {
        count.textContent = rows.length + ' province' + (rows.length > 1 ? 's' : '') + ' shown'
          + (island === 'All' ? ' — mid-2025, BPS.' : ' in ' + island + ' — mid-2025, BPS.');
      }
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(c.getAttribute('data-island') === island));
      });
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () { renderProvinces(c.getAttribute('data-island')); });
    });
    renderProvinces('All');
  }

  /* ---------- Labour ---------- */
  if (page === 'labour') {
    var unemp = document.getElementById('unemp-chart');
    if (unemp) {
      unemp.innerHTML = lineChart(
        NUSA.labour.unemploymentSeries.map(function (u) { return { label: u.label, value: u.value }; }),
        { label: 'Open unemployment rate, percent', floor: 4.5, format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }
    var informal = document.getElementById('informal-chart');
    var informalLegend = document.getElementById('informal-legend');
    if (informal) {
      informal.innerHTML = donutChart(
        [
          { name: 'Informal workers', value: NUSA.labour.informal.share },
          { name: 'Formal workers', value: 100 - NUSA.labour.informal.share },
        ],
        { label: 'Informal share of employment, August 2025', centre: '57.8%', centreSub: 'informal' }
      );
    }
    if (informalLegend) {
      informalLegend.innerHTML = donutLegend(
        [
          { name: 'Informal workers', value: NUSA.labour.informal.share },
          { name: 'Formal workers', value: 100 - NUSA.labour.informal.share },
        ],
        function (s) { return s.value.toFixed(2) + '%'; }
      );
    }
    var status = document.getElementById('status-chart');
    if (status) {
      status.innerHTML = hBarChart(
        NUSA.labour.status.map(function (s) { return { name: s.name, value: s.share }; }),
        { label: 'Employment status, August 2025', format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }
  }

  /* ---------- Prices ---------- */
  if (page === 'prices') {
    var monthly = document.getElementById('monthly-chart');
    if (monthly) {
      monthly.innerHTML = barChart(
        NUSA.prices.monthly2025.map(function (m) { return { label: m.month, value: m.value }; }),
        { label: 'Monthly CPI inflation, year on year, 2025', format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }
    var yearly = document.getElementById('yearly-chart');
    if (yearly) {
      yearly.innerHTML = lineChart(
        NUSA.prices.yearly.map(function (y) { return { label: String(y.year), value: y.value }; }),
        { label: 'Annual CPI inflation, December year on year', format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }

    /* Component tabs: components vs province extremes. */
    var tabBtns = document.querySelectorAll('[data-tab]');
    var panels = {
      components: document.getElementById('tab-components'),
      provinces: document.getElementById('tab-provinces'),
    };
    function selectTab(name) {
      tabBtns.forEach(function (b) {
        b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === name));
      });
      Object.keys(panels).forEach(function (k) {
        if (panels[k]) panels[k].hidden = (k !== name);
      });
    }
    tabBtns.forEach(function (b) {
      b.addEventListener('click', function () { selectTab(b.getAttribute('data-tab')); });
    });
    selectTab('components');

    var comp = document.getElementById('component-chart');
    if (comp) {
      comp.innerHTML = hBarChart(
        NUSA.prices.components2025.map(function (c) { return { name: c.name, value: c.value }; }),
        { label: 'Inflation components, 2025', format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }
  }

  /* ---------- Poverty ---------- */
  if (page === 'poverty') {
    var pov = document.getElementById('poverty-chart');
    if (pov) {
      pov.innerHTML = lineChart(
        NUSA.poverty.trend.map(function (t) { return { label: t.label, value: t.value }; }),
        { label: 'Poverty rate, percent of population', floor: 7.5, format: function (v) { return v.toFixed(2) + '%'; } }
      );
    }
    var gini = document.getElementById('gini-chart');
    if (gini) {
      gini.innerHTML = lineChart(
        NUSA.poverty.gini.map(function (g) { return { label: g.label, value: g.value }; }),
        { label: 'Gini ratio', floor: 0.3, format: function (v) { return v.toFixed(3); } }
      );
    }
    var line = document.getElementById('poverty-line-chart');
    var lineLegend = document.getElementById('poverty-line-legend');
    if (line) {
      line.innerHTML = donutChart(
        [
          { name: 'Food', value: NUSA.poverty.line2025.food },
          { name: 'Non-food', value: NUSA.poverty.line2025.nonFood },
        ],
        { label: 'Poverty line composition, March 2025', centre: 'Rp609,160', centreSub: 'per person / month' }
      );
    }
    if (lineLegend) {
      lineLegend.innerHTML = donutLegend(
        [
          { name: 'Food — Rp454,299', value: NUSA.poverty.line2025.food },
          { name: 'Non-food — Rp154,861', value: NUSA.poverty.line2025.nonFood },
        ],
        function (s) { return s.value.toFixed(2) + '%'; }
      );
    }
  }
})();

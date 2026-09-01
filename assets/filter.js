/* Live filter for cheatsheet pages.
   Hides non-matching rows, then any section left with nothing to show.
   Progressive enhancement: without JS the sheet is simply unfiltered. */
(function () {
    var input = document.getElementById('filter');
    var sheet = document.getElementById('sheet');
    if (!input || !sheet) return;

    var counter = document.getElementById('count');
    var noresults = document.getElementById('noresults');
    var sections = Array.prototype.map.call(sheet.querySelectorAll('section'), function (section) {
        return {
            el: section,
            heading: (section.querySelector('h2') || {}).textContent || '',
            rows: Array.prototype.map.call(section.querySelectorAll('tr'), function (tr) {
                return { el: tr, text: tr.textContent.toLowerCase() };
            })
        };
    });

    var total = sections.reduce(function (n, s) { return n + s.rows.length; }, 0);

    function apply(query) {
        var q = query.trim().toLowerCase();
        var shown = 0;

        sections.forEach(function (section) {
            // A section whose heading matches keeps all of its rows.
            var headingHit = q && section.heading.toLowerCase().indexOf(q) !== -1;
            var visible = 0;

            section.rows.forEach(function (row) {
                var hit = !q || headingHit || row.text.indexOf(q) !== -1;
                row.el.classList.toggle('is-hidden', !hit);
                if (hit) visible++;
            });

            section.el.classList.toggle('is-hidden', visible === 0);
            shown += visible;
        });

        if (counter) {
            counter.textContent = q ? shown + ' of ' + total : total + ' commands';
        }
        if (noresults) {
            noresults.classList.toggle('show', shown === 0);
        }
    }

    input.addEventListener('input', function () { apply(input.value); });

    input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            input.value = '';
            apply('');
            input.blur();
        }
    });

    // "/" focuses the filter, the way it would in a pager.
    document.addEventListener('keydown', function (e) {
        if (e.key === '/' && document.activeElement !== input) {
            e.preventDefault();
            input.focus();
            input.select();
        }
    });

    apply('');
})();

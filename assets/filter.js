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
            heading: ((section.querySelector('h2') || {}).textContent || '').toLowerCase(),
            // Prose- or code-only sections have no rows; they match as one unit.
            text: (section.textContent || '').toLowerCase(),
            rows: Array.prototype.map.call(section.querySelectorAll('tr'), function (tr) {
                return { el: tr, text: tr.textContent.toLowerCase() };
            })
        };
    });

    var total = sections.reduce(function (n, s) { return n + s.rows.length; }, 0);

    function apply(query) {
        var q = query.trim().toLowerCase();
        var shownRows = 0;
        var shownSections = 0;

        sections.forEach(function (section) {
            // A section whose heading matches keeps everything under it.
            var headingHit = !q || section.heading.indexOf(q) !== -1;

            if (section.rows.length === 0) {
                var hit = headingHit || section.text.indexOf(q) !== -1;
                section.el.classList.toggle('is-hidden', !hit);
                if (hit) shownSections++;
                return;
            }

            var visible = 0;
            section.rows.forEach(function (row) {
                var rowHit = headingHit || row.text.indexOf(q) !== -1;
                row.el.classList.toggle('is-hidden', !rowHit);
                if (rowHit) visible++;
            });

            section.el.classList.toggle('is-hidden', visible === 0);
            if (visible) shownSections++;
            shownRows += visible;
        });

        if (counter) {
            counter.textContent = q ? shownRows + ' of ' + total : total + ' commands';
        }
        if (noresults) {
            noresults.classList.toggle('show', shownSections === 0);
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

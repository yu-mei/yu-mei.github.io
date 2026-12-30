---
layout: page
permalink: /publications/
title: Publications
nav: true
nav_order: 3
---

{% include bib_search.liquid %}

<div class="publications" id="publication-list">
  <section data-venue-group="journal" aria-labelledby="journal-heading">
    <h2 id="journal-heading">Journals</h2>
    {% comment %}The T-RO submission keeps its Preprint badge while under review.{% endcomment %}
    {% bibliography --query @*[abbr=Journal||abbr=Preprint]* %}
  </section>
  <section data-venue-group="conference" aria-labelledby="conference-heading">
    <h2 id="conference-heading">Conferences</h2>
    {% bibliography --query @*[abbr=Conference]* %}
  </section>
</div>

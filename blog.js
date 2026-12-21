// Ten plik wyświetla blogi. Nie musisz go edytować.

function formatujDate(tekst) {
  const d = new Date(tekst + "T12:00:00");
  if (isNaN(d)) return tekst;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function posortowane(blog) {
  return (WPISY[blog] || []).slice().sort(function (a, b) {
    return (b.data || "").localeCompare(a.data || "");
  });
}

// Lista wpisów na stronie career.html / personal.html
function pokazListe(blog) {
  const miejsce = document.getElementById("lista");
  const wpisy = posortowane(blog);

  if (!wpisy.length) {
    miejsce.innerHTML = '<p class="pusto">the first letter is on its way</p>';
    return;
  }

  wpisy.forEach(function (w) {
    const link = document.createElement("a");
    link.className = "wpis-na-liscie";
    link.href = "wpis.html?blog=" + encodeURIComponent(blog) + "&plik=" + encodeURIComponent(w.plik);

    const tytul = document.createElement("h2");
    tytul.textContent = w.tytul;
    link.appendChild(tytul);

    const data = document.createElement("div");
    data.className = "data";
    data.textContent = formatujDate(w.data);
    link.appendChild(data);

    if (w.opis) {
      const opis = document.createElement("p");
      opis.textContent = w.opis;
      link.appendChild(opis);
    }

    miejsce.appendChild(link);
  });
}

// Pojedynczy wpis na stronie wpis.html
function pokazWpis() {
  const parametry = new URLSearchParams(location.search);
  const blog = parametry.get("blog");
  const plik = parametry.get("plik") || "";
  const miejsce = document.getElementById("wpis");
  const nazwyBlogow = { career: "career journal", personal: "personal journal" };

  const wpis = (WPISY[blog] || []).find(function (w) { return w.plik === plik; });

  if (!wpis || !/^[a-z0-9-]+\.md$/.test(plik)) {
    miejsce.innerHTML = '<p class="pusto">this letter got lost in the woods</p>';
    return;
  }

  document.title = wpis.tytul + " · letters from the woods";
  document.querySelector('nav a[href="' + blog + '.html"]').classList.add("aktywny");

  const wstecz = document.getElementById("wstecz");
  wstecz.href = blog + ".html";
  wstecz.textContent = "← back to " + nazwyBlogow[blog];

  fetch("posts/" + blog + "/" + plik)
    .then(function (odp) {
      if (!odp.ok) throw new Error("brak pliku");
      return odp.text();
    })
    .then(function (tekst) {
      miejsce.innerHTML =
        "<h1></h1><div class=\"data\"></div>" + marked.parse(tekst);
      miejsce.querySelector("h1").textContent = wpis.tytul;
      miejsce.querySelector(".data").textContent = formatujDate(wpis.data);
    })
    .catch(function () {
      miejsce.innerHTML = '<p class="pusto">this letter got lost in the woods</p>';
    });
}

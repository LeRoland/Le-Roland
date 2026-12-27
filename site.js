const echap = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LOGEMENT = document.body.dataset.logement || 'Le Roland';

  // =========================
  // HEADER
  // =========================

  const header = document.getElementById('siteHeader');

  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    });
  }


  // =========================
  // MENU MOBILE
  // =========================

  const nav = document.getElementById('mainNav');
  const navToggle = document.getElementById('navToggle');

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });

    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
      });
    });
  }


  // =========================
  // ANIMATIONS
  // =========================

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => {
    io.observe(el);
  });


  // =========================
  // FORMULAIRE RÉSERVATION
  // =========================

  const bookingForm =
    document.getElementById('bookingForm');

  if (bookingForm) {

    bookingForm.addEventListener('submit', function(e) {

      e.preventDefault();

      const f = e.target;

      const subject = encodeURIComponent(
        `Demande de réservation — ${LOGEMENT} (${f.arrivee.value} au ${f.depart.value})`
      );

      const body = encodeURIComponent(
`Nom : ${f.nom.value}
Téléphone : ${f.tel.value}
Email : ${f.email.value}
Arrivée souhaitée : ${f.arrivee.value}
Départ souhaité : ${f.depart.value}
Nombre de personnes : ${f.personnes.value}

Message :
${f.message.value || "—"}`
      );

      window.location.href =
        `mailto:Sci3mk@gmail.com?subject=${subject}&body=${body}`;

      const status =
        document.getElementById('formStatus');

      if (status) {
        status.textContent =
          "Votre messagerie va s'ouvrir avec la demande pré-remplie.";
      }
    });
  }


  // =========================
  // FORMULAIRE AVIS
  // =========================

  const reviewForm =
    document.getElementById('reviewForm');

  if (reviewForm) {

    reviewForm.addEventListener('submit', function(e) {

      e.preventDefault();

      const f = e.target;

      const subject = encodeURIComponent(
        `Nouvel avis — Le Roland (${f.nom.value})`
      );

      const body = encodeURIComponent(
`Prénom : ${f.nom.value}
Logement : ${f.logement.value}
Note : ${f.note.value}

Avis :
${f.texte.value}`
      );

      window.location.href =
        `mailto:Sci3mk@gmail.com?subject=${subject}&body=${body}`;

      const status =
        document.getElementById('reviewStatus');

      if (status) {
        status.textContent =
          "Merci ! Votre messagerie va s'ouvrir — votre avis sera publié ici après lecture.";
      }
    });
  }


  // =========================
  // AVIS PUBLIÉS
  // =========================

  if (document.getElementById('reviewsList')) fetch('avis.json')
    .then(response => response.json())
    .then(avis => {

      const liste =
        document.getElementById('reviewsList');

      if (!liste) return;

      liste.innerHTML = avis.map(a => `
        <article class="review-card">
          <div class="review-stars">
            ${'★'.repeat(a.note)}${'☆'.repeat(5 - a.note)}
          </div>

          <p class="review-text">
            « ${echap(a.texte)} »
          </p>

          <div class="review-author">
            ${echap(a.nom)} · ${echap(a.logement || 'Le petit Roland')}
          </div>
        </article>
      `).join('');

    })
    .catch(error => {
      console.error(
        'Impossible de charger les avis :',
        error
      );
    });


  // ==================================================
  // CALENDRIER
  // ==================================================

  let disponibilites = [];

  let moisActuel = new Date();
moisActuel.setDate(1);


  const calendarGrid =
    document.getElementById('calendarGrid');

  const calendarMonth =
    document.getElementById('calendarMonth');

  const calendarDetails =
    document.getElementById('calendarDetails');

  const prevMonth =
    document.getElementById('prevMonth');

  const nextMonth =
    document.getElementById('nextMonth');


  // =========================
  // DATES
  // =========================

  function creerDate(dateString) {
    return new Date(dateString + 'T12:00:00');
  }


  function formatDate(date) {

    return new Intl.DateTimeFormat(
      'fr-FR',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    ).format(date);

  }


  function formatPrix(prix) {

    return Number(prix)
      .toLocaleString('fr-FR') + ' €';

  }


  // ==================================================
  // SEMAINE CORRESPONDANTE
  // ==================================================

  function trouverSemaine(date) {

    const jour = new Date(date);

    jour.setHours(12, 0, 0, 0);


    /*
      Cherche une période enregistrée
      dans disponibilites.json
    */

    const existante =
      disponibilites.find(semaine => {

        const debut =
          creerDate(semaine.debut);

        const fin =
          creerDate(semaine.fin);

        return jour >= debut && jour < fin;

      });


    if (existante) {
      return existante;
    }


    /*
      Si aucune période n'est renseignée,
      on crée automatiquement une semaine
      samedi → samedi.
    */

    const samedi =
      new Date(jour);


    const jourSemaine =
      samedi.getDay();


    let decalage;


    if (jourSemaine === 6) {
      decalage = 0;
    }
    else if (jourSemaine === 0) {
      decalage = -1;
    }
    else {
      decalage = 6 - jourSemaine;
    }


    samedi.setDate(
      samedi.getDate() + decalage
    );


    samedi.setHours(12, 0, 0, 0);


    const fin =
      new Date(samedi);


    fin.setDate(
      fin.getDate() + 7
    );


    /*
      TARIF ÉTÉ 2027

      Du 3 juillet au 4 septembre :
      300 €
    */

    const debutEte =
      new Date('2027-07-03T12:00:00');

    const finEte =
      new Date('2027-09-04T12:00:00');


    if (document.body.dataset.logement === 'Le grand Roland') return null;

    let prix = 250;


    if (
      samedi >= debutEte &&
      samedi < finEte
    ) {
      prix = 300;
    }


    return {

      debut:
        samedi.toISOString().split('T')[0],

      fin:
        fin.toISOString().split('T')[0],

      prix: prix,

      statut: 'disponible',

      automatique: true

    };

  }


  // ==================================================
  // DÉTAILS
  // ==================================================

  function afficherDetails(semaine) {

    if (!calendarDetails) return;


    const debut =
      creerDate(semaine.debut);

    const fin =
      creerDate(semaine.fin);


    let titre = '';
    let message = '';
    let bouton = '';


    if (semaine.statut === 'disponible') {

      titre = '🟢 Disponible';

      message =
        'Cette semaine est disponible à la réservation.';

      bouton = `
        <a href="#reserver"
           class="calendar-book">
          Demander à réserver
        </a>
      `;

    }


    else if (semaine.statut === 'reserve') {

      titre = '🔴 Réservé';

      message =
        'Cette semaine n’est plus disponible.';

    }


    else if (semaine.statut === 'bloque') {

      titre = '⚫ Indisponible';

      message =
        'Cette période est actuellement indisponible.';

    }


    calendarDetails.innerHTML = `

      <h3>${titre}</h3>

      <p>
        <strong>
          ${formatDate(debut)}
          →
          ${formatDate(fin)}
        </strong>
      </p>

      <p>
        Prix :
        <strong>
          ${formatPrix(semaine.prix)}
          / semaine
        </strong>
      </p>

      <p>
        ${message}
      </p>

      ${bouton}

    `;


    /*
      Le bouton fonctionne également
      après avoir été créé dynamiquement.
    */

    const boutonReservation =
      calendarDetails.querySelector('.calendar-book');

    if (boutonReservation) {

      boutonReservation.addEventListener(
        'click',
        function(e) {

          e.preventDefault();

          const reservation =
            document.getElementById('reserver');

          if (reservation) {

            reservation.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });

          }

        }
      );

    }

  }


  // ==================================================
  // AFFICHAGE CALENDRIER
  // ==================================================

  function afficherCalendrier() {

    if (!calendarGrid || !calendarMonth) {
      return;
    }


    const annee =
      moisActuel.getFullYear();

    const mois =
      moisActuel.getMonth();


    calendarMonth.textContent =
      new Intl.DateTimeFormat(
        'fr-FR',
        {
          month: 'long',
          year: 'numeric'
        }
      ).format(moisActuel);


    calendarGrid.innerHTML = '';


    const premierJour =
      new Date(
        annee,
        mois,
        1
      );


    const dernierJour =
      new Date(
        annee,
        mois + 1,
        0
      );


    /*
      Lundi = première colonne
    */

    let premierJourSemaine =
      premierJour.getDay();


    premierJourSemaine =
      premierJourSemaine === 0
        ? 6
        : premierJourSemaine - 1;


    /*
      Cases vides
    */

    for (
      let i = 0;
      i < premierJourSemaine;
      i++
    ) {

      const cellule =
        document.createElement('div');

      cellule.className =
        'calendar-day empty';

      calendarGrid.appendChild(cellule);

    }


    /*
      Jours
    */

    for (
      let jour = 1;
      jour <= dernierJour.getDate();
      jour++
    ) {

      const date =
        new Date(
          annee,
          mois,
          jour
        );

      date.setHours(12, 0, 0, 0);


      const cellule =
        document.createElement('div');

      cellule.className =
        'calendar-day';


      /*
        Numéro
      */

      const numero =
        document.createElement('div');

      numero.className =
        'calendar-date';

      numero.textContent =
        jour;

      cellule.appendChild(numero);


      /*
        Semaine
      */

      const semaine =
        trouverSemaine(date);


      if (semaine) {

        // Classes CSS (available / reserved / blocked)
        if (semaine.statut === 'disponible') {
          cellule.classList.add('available');
        } else if (semaine.statut === 'reserve') {
          cellule.classList.add('reserved');
        } else if (semaine.statut === 'bloque') {
          cellule.classList.add('blocked');
        } else {
          cellule.classList.add(semaine.statut);
        }


        /*
          POINT VERT / ROUGE / NOIR
          
          Visible directement sur le calendrier.
        */

        const point =
          document.createElement('span');

        point.className =
          'calendar-dot';


        if (semaine.statut === 'disponible') {
          point.classList.add('available');
        }

        else if (semaine.statut === 'reserve') {
          point.classList.add('reserved');
        }

        else if (semaine.statut === 'bloque') {
          point.classList.add('blocked');
        }


        cellule.appendChild(point);


        /*
          Le prix est également visible
          directement.
        */

        const prix =
          document.createElement('div');

        prix.className =
          'calendar-price';

        prix.textContent =
          formatPrix(semaine.prix);

        cellule.appendChild(prix);


        /*
          Clic sur la journée
        */

        cellule.addEventListener(
          'click',
          () => {
            afficherDetails(semaine);
          }
        );


        /*
          Survol ordinateur
        */

        cellule.title =
          formatDate(
            creerDate(semaine.debut)
          )
          + ' → ' +
          formatDate(
            creerDate(semaine.fin)
          )
          + ' · ' +
          formatPrix(semaine.prix);

      }


      calendarGrid.appendChild(
        cellule
      );

    }


    /*
      Bouton précédent
    */

    if (prevMonth) {

      const minimum =
        new Date(2026, 10, 1);

      prevMonth.disabled =
        moisActuel <= minimum;

    }

  }


  // ==================================================
  // MOIS PRÉCÉDENT
  // ==================================================

  if (prevMonth) {

    prevMonth.addEventListener(
      'click',
      () => {

        moisActuel =
          new Date(
            moisActuel.getFullYear(),
            moisActuel.getMonth() - 1,
            1
          );

        afficherCalendrier();

      }
    );

  }


  // ==================================================
  // MOIS SUIVANT
  // ==================================================

  if (nextMonth) {

    nextMonth.addEventListener(
      'click',
      () => {

        moisActuel =
          new Date(
            moisActuel.getFullYear(),
            moisActuel.getMonth() + 1,
            1
          );

        afficherCalendrier();

      }
    );

  }


  // ==================================================
  // CHARGEMENT JSON
  // ==================================================

  if (calendarGrid) {

    fetch(document.body.dataset.dispos)

      .then(response => {

        if (!response.ok) {
          throw new Error(
            'Impossible de charger disponibilites.json'
          );
        }

        return response.json();

      })

      .then(data => {

        disponibilites = data;
        if (data.length && creerDate(data[0].debut) > moisActuel) {
          moisActuel = creerDate(data[0].debut);
          moisActuel.setDate(1);
        }
        if (!data.length) {
          document.querySelector('#disponibilites .calendar-card').innerHTML = '<p>Les dates d’ouverture seront annoncées bientôt.</p>';
          return;
        }

        afficherCalendrier();

      })

      .catch(error => {

        console.error(error);

        calendarGrid.innerHTML = `
          <p>
            Impossible de charger les disponibilités.
          </p>
        `;

      });

  }
  

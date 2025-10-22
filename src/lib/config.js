  
export const formConfig = {
    steps: [
      { question: "Pour commencer, quel est votre nom de famille ?", field: 'nom', type: 'text' },
      { question: "Merci. Quel est votre prénom ?", field: 'prenom', type: 'text' },
      { question: "Parfait. Maintenant, quelle est votre adresse complète ?", field: 'adresse', type: 'text' },
      { 
        question: "Quel est votre email ?", 
        field: 'email', 
        type: 'email',
        validation: (value) => {
          const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return re.test(value) || "Veuillez entrer un email valide";
        }
      },
      { 
        question: "Quel est votre numéro de téléphone ?", 
        field: 'telephone', 
        type: 'tel',
        validation: (value) => {
          const re = /^[0-9]{9,15}$/;
          return re.test(value) || "Veuillez entrer un numéro valide (9 à 15 chiffres)";
        }
      },
      { 
        question: "Combien d'élèves souhaitez-vous inscrire ?", 
        field: 'nombreEleves', 
        type: 'number',
        validation: (value) => {
          return value > 0 || "Le nombre doit être supérieur à 0";
        }
      },
      { 
        question: "Quels sont les noms des élèves (séparés par des virgules) ?", 
        field: 'nomsEleves', 
        type: 'text',
        validation: (value) => {
          return value.trim().length > 0 || "Veuillez entrer au moins un nom";
        }
      },
      {
        question: "Comment nous avez-vous connus ?",
        field: 'commentConnu',
        type: 'options',
        options: [
          "affichages flyers",
          "bouche à oreille",
          "panneau publicitaire",
          "site",
          "réseaux sociaux",
          "Radio",
          "TV",
          "parrainage",
          "Revenant",
          "autres"
        ]
      },
      {
        question: (index) => `Quelle est la classe de l'élève ${index + 1} ?`,
        field: 'classes',
        type: 'options',
        options: [
          "Préscolaire",
          "CI",
          "CP",
          "CE1",
          "CE2",
          "CM1",
          "CM2",
          "6e",
          "5e",
          "4e",
          "3e",
          "2nde",
          "1ere",
          "Terminal",
          "Communication, Arabe, alphabetisation"
        ],
         dynamic: true
      },
      {
        question: (index) => `Quel programme pour l'élève ${index + 1} ?`,
        field: 'programmes',
        type: 'options',
        options: [
          "Programme Sénégalais",
          "Programme Francais",
          "Programme Americain",
          "Programme Bilingue",
          "Programme Trilingue",
          "Alphabetisation"
        ],
         dynamic: true
      },
      {
        question: "Quelle matière souhaitez-vous étudier ?",
        field: 'matieres',
        type: 'options',
        options: [
          "ANGLAIS",
          "ARABE",
          "COMMUNICATION FRANCAIS",
          "COMMUNICATION ANGLAIS",
          "COMPTABILITE",
          "ECONOMIE",
          "ENSEIGNEMENT ELEMENTAIRE",
          "ESPAGNOL",
          "FRANCAIS",
          "HG",
          "MATHEMATIQUES",
          "MATHEMATIQUES FINANCIERES",
          "PC",
          "PHILOSOPHIE",
          "SVT",
          "AUTRES LANGUES",
          "GENERAL",
          "AUTRES"
        ],
        special: 'matieres'
      },
      {
        question: "Quel est le montant que vous souhaitez payer ?",
        field: 'montant',
        type: 'number',
        validation: (value) => {
          return value > 0 || "Le montant doit être supérieur à 0";
        }
      },
      {
        question: "Quelle est la date de démarrage souhaitée ? (JJ/MM/AAAA)",
        field: 'dateDebut',
        type: 'date',
        validation: (value) => {
          // Format de date JJ/MM/AAAA
          const date = new Date(value).toLocaleDateString('fr-FR'); // Convertir la chaîne de caractères en objet Date en utilisant le format JJ/MM/AAAA
          console.log(date);
          
          const re = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/;
          return re.test(date) || "Format de date invalide (JJ/MM/AAAA)";
        }
      },
      {
        question: "Acceptez-vous les conditions générales de vente ?",
        field: 'conditions',
        type: 'options',
        options: ["oui", "non"]
      }
    ],
    planningSteps: [
      { question: "Quels jours souhaitez-vous pour la session ? (max 5 jours)", type: 'days' },
      { question: "Quelle heure de début ? (HH:MM)", type: 'time' },
      { question: "Quelle heure de fin ? (HH:MM)", type: 'time' }
    ]
  };



  export const submitDonnees = async (data) => {
     const basicAuth = btoa("jangalma:fooNekkJ@ng");
     const options = {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
        "X-API-KEY": "dialoukaye",
      },
       body: data
    };
     try{
       const response = await fetch(
            `https://pointel.jangalma.net/gestion/api/inscription`,
            options
        );
        const datas = await response.json();
       return datas;

     } catch(e){
        console.log("une erreur est sur venue", e);
        return null;
    }
  }


  export const handleOpenInNewTab = (url) => {
  const newWindow = window.open(
    url , 
    '_blank',
  );
  if (newWindow) newWindow.opener = null; // Sécurité contre les attaques de type tabnabbing
};
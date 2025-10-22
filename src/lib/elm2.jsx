import { useState, useEffect, useRef } from 'react';
import Message from './Message';
import OptionButton from './OptionButton';

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

const Chatbot = () => {
  // États principaux
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const messagesEndRef = useRef(null);

  // Données utilisateur
  const [userData, setUserData] = useState({
    nom: '',
    prenom: '',
    adresse: '',
    email: '',
    telephone: '',
    nombreEleves: '',
    nomsEleves: [],
    commentConnu: '',
    classes: [],
    programmes: [],
    matieres: [],
    planning: [],
    montant: '',
    dateDebut: '',
    conditions: ''
  });

  // États pour la gestion des flux dynamiques
  const [currentEleveIndex, setCurrentEleveIndex] = useState(0);
  const [addingMatiere, setAddingMatiere] = useState(false);
  const [planningPhase, setPlanningPhase] = useState({
    active: false,
    currentDay: null,
    startTime: '',
    endTime: '',
    completedSessions: []
  });

  // Configuration des étapes du formulaire
  const formConfig = {
    steps: [
      { question: "Pour commencer, quel est votre nom de famille ?", field: 'nom', type: 'text' },
      { question: "Merci. Quel est votre prénom ?", field: 'prenom', type: 'text' },
      { question: "Parfait. Maintenant, quelle est votre adresse complète ?", field: 'adresse', type: 'text' },
      { 
        question: "Quel est votre email ?", 
        field: 'email', 
        type: 'email',
        validation: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || "Veuillez entrer un email valide"
      },
      { 
        question: "Quel est votre numéro de téléphone ?", 
        field: 'telephone', 
        type: 'tel',
        validation: (value) => /^[0-9]{9,15}$/.test(value) || "Veuillez entrer un numéro valide (9 à 15 chiffres)"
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
        question: "Combien d'élèves souhaitez-vous inscrire ?", 
        field: 'nombreEleves', 
        type: 'number',
        validation: (value) => value > 0 || "Le nombre doit être supérieur à 0"
      },
      { 
        question: "Quels sont les noms des élèves (séparés par des virgules) ?", 
        field: 'nomsEleves', 
        type: 'text',
        validation: (value) => {
          const names = value.split(',').map(name => name.trim()).filter(name => name);
          return names.length > 0 || "Veuillez entrer au moins un nom";
        },
        transform: (value) => value.split(',').map(name => name.trim()).filter(name => name)
      },
      {
        question: (index) => `Quelle est la classe de l'élève ${index + 1} ?`,
        field: 'classes',
        type: 'options',
        options: [
          "PRESCO - Préscolaire",
          "CI - CI",
          "CP - CP",
          "CE1 - CE1",
          "CE2 - CE2",
          "CM1 - CM1",
          "CM2 - CM2",
          "6e - 6e",
          "5e - 5e",
          "4e - 4e",
          "3e - 3e",
          "2nde - 2nde",
          "1ere - 1ere",
          "Tle - Terminal",
          "NA - Communication, Arabe, alphabetisation"
        ],
        dynamic: true
      },
      {
        question: (index) => `Quel programme pour l'élève ${index + 1} ?`,
        field: 'programmes',
        type: 'options',
        options: [
          "Prog Sénégalais - Programme Sénégalais",
          "Prog Francais - Programme Francais",
          "Prog Americain - Programme Americain",
          "Prog Bilingue - Programme Bilingue",
          "Prog Trilingue - Programme Trilingue",
          "Alphabetisation - Alphabetisation"
        ],
        dynamic: true
      },
      {
        question: "Quelle matière souhaitez-vous ajouter ?",
        field: 'matieres',
        type: 'options',
        options: [
          "ANGLAIS - ANGLAIS",
          "ARABE - ARABE",
          "COMMUNICATION FRANCAIS - COMMUNICATION FRANCAIS",
          "COMMUNICATION ANGLAIS - COMMUNICATION ANGLAIS",
          "COMPTABILITE - COMPTABILITE",
          "ECONOMIE - ECONOMIE",
          "ENSEIGNEMENT ELEMENTAIRE - ENSEIGNEMENT ELEMENTAIRE",
          "ESPAGNOL - ESPAGNOL",
          "FRANCAIS - FRANCAIS",
          "HG - HG",
          "MATHEMATIQUES - MATHEMATIQUES",
          "MATHEMATIQUES FINANCIERES - MATHEMATIQUES FINANCIERES",
          "PC - PC",
          "PHILOSOPHIE - PHILOSOPHIE",
          "SVT - SVT",
          "AUTRES LANGUES - AUTRES LANGUES",
          "GENERAL - GENERAL",
          "AUTRES - AUTRES"
        ],
        special: 'matieres'
      },
      {
        question: "Quel est le montant que vous souhaitez payer ?",
        field: 'montant',
        type: 'number',
        validation: (value) => value > 0 || "Le montant doit être supérieur à 0"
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
    ]
  };

  // Fonctions utilitaires
 const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  const addBotMessage = (text) => {
    setMessages(prev => [...prev, { text, isUser: false }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { text, isUser: true }]);
  };

// Fonction helper pour obtenir le texte de la question
const getQuestionText = (stepConfig, index) => {
  if (!stepConfig.question) return '';
   
  if (typeof stepConfig.question === 'function') {
    return stepConfig.question(index);
  }
  
  return stepConfig.question;
};

  // Gestion des étapes dynamiques
  const handleDynamicSteps = () => {
    const currentStepConfig = formConfig.steps[currentStep];
    
    var indexel = 0;
    console.log("elm" , currentStepConfig);
    console.log("indexel" , indexel);
    console.log("currentEleveIndex" , currentEleveIndex);
    
    // Gestion des classes/programmes par élève
    if (currentStepConfig?.dynamic) {
        if (currentEleveIndex < userData.nombreEleves - 1) {

          setCurrentEleveIndex(currentEleveIndex + 1);
          const nextQuestion = getQuestionText(currentStepConfig, currentEleveIndex + 1);
          addBotMessage(nextQuestion);
          // on ajouter une seule foit currentStep + 1
          if(currentEleveIndex === userData.nombreEleves - 1) setCurrentStep(currentStep + 1);

         
        return false; // Ne pas passer à l'étape suivante
       }

      setCurrentEleveIndex(0); // Réinitialiser pour les prochaines étapes
      return true;
    }

    // Gestion des matières
    if (currentStepConfig?.special === 'matieres') {
      // on ajouter une seule foit currentStep + 1
      if (userData.matieres.length === 0 || addingMatiere) {
        if(userData.matieres.length === 0 ) setCurrentStep(currentStep + 1);
          if(userData.matieres.length >= 1) {
               addBotMessage("Souhaitez-vous ajouter une autre matière ? (oui/non)");
              setAddingMatiere(true);
              return false;
          };
          if (userData.matieres.length >= 5) {
          addBotMessage("Vous avez atteint le maximum de 5 matières.");
          setAddingMatiere(false);
          return true; // Passer à l'étape suivante
        }
        addBotMessage(currentStepConfig.question);
        setAddingMatiere(false);
        return false; // Rester sur la sélection de matière
      } else {
        addBotMessage("Souhaitez-vous ajouter une autre matière ? (oui/non)");
        setAddingMatiere(true);
        return false;
      }
    }

    return true; // Passer à l'étape suivante normalement
  };

  // Gestion du planning
  const startPlanning = () => {
    setPlanningPhase({
      active: true,
      currentDay: null,
      startTime: '',
      endTime: '',
      completedSessions: []
    });
    addBotMessage("Veuillez sélectionner un jour pour votre cours (lundi à dimanche):");
  };

  const handleDaySelection = (day) => {
    setPlanningPhase(prev => ({
      ...prev,
      currentDay: day
    }));
    addUserMessage(day);
    addBotMessage(`Vous avez choisi ${day}. Quelle heure de début souhaitez-vous ? (HH:MM)`);
  };

  const handleTimeInput = (time, isStartTime) => {
    if (isStartTime) {
      setPlanningPhase(prev => ({
        ...prev,
        startTime: time
      }));
      addUserMessage(time);
      addBotMessage(`Heure de début enregistrée: ${time}. Quelle heure de fin souhaitez-vous ? (HH:MM)`);
    } else {
      const newSession = {
        day: planningPhase.currentDay,
        start: planningPhase.startTime,
        end: time
      };
      
      const newSessions = [...planningPhase.completedSessions, newSession];
      
      setPlanningPhase({
        currentDay: null,
        startTime: '',
        endTime: '',
        completedSessions: newSessions,
        active: newSessions.length < 5
      });
      
      addUserMessage(time);
      addBotMessage(`Session enregistrée: ${newSession.day} de ${newSession.start} à ${newSession.end}`);
      
      if (newSessions.length < 2) {
        addBotMessage("Souhaitez-vous ajouter un autre jour de cours ? (oui/non)");
        setPlanningPhase(prev => ({
            ...prev,
            currentDay: null,
        }))
      } else {
        finalizePlanning();
      }
    }
  };

  const finalizePlanning = () => {
    setUserData(prev => ({
      ...prev,
      planning: planningPhase.completedSessions
    }));
    addBotMessage("Votre planning a bien été enregistré.");
    setCurrentStep(prev => prev + 1);
  };

  // Gestion des réponses
  const handleOptionSelect = (value) => {
    const currentStepConfig = formConfig.steps[currentStep];
  const fieldValue = value.split(' - ')[0];
  
  // Mise à jour des données utilisateur
  setUserData(prev => {
    if (currentStepConfig.dynamic) {
      const newArray = [...(prev[currentStepConfig.field] || [])];
      newArray[currentEleveIndex] = fieldValue;
      return { ...prev, [currentStepConfig.field]: newArray };
    }
    if (currentStepConfig.special === 'matieres') {
      return { ...prev, matieres: [...prev.matieres, fieldValue] };
    }
    return { ...prev, [currentStepConfig.field]: fieldValue };
  });

  addUserMessage(value);
  setInputValue('');
  nextStep();
  };

  const handleMatiereResponse = (response) => {
    addUserMessage(response);
    
    if (response.toLowerCase() === 'oui') {
      setAddingMatiere(false);
      addBotMessage(formConfig.steps.find(step => step.special === 'matieres').question);
    } else {
      setAddingMatiere(false);
    //   setCurrentStep(prev => prev + 1);
      nextStep();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const currentStepConfig = formConfig.steps[currentStep - 1];
    
    // Validation
    if (currentStepConfig.validation) {
      const validationResult = currentStepConfig.validation(inputValue);
      if (validationResult !== true) {
        addBotMessage(validationResult);
        return;
      }
    }

    // Transformation des données si nécessaire
    const value = currentStepConfig.transform 
      ? currentStepConfig.transform(inputValue)
      : inputValue;

    setUserData(prev => ({
      ...prev,
      [currentStepConfig.field]: value
    }));

    addUserMessage(inputValue);
    setInputValue('');
    nextStep();
  };

  // Gestion du flux principal
  const nextStep = () => {
      // D'abord gérer les étapes dynamiques
  if (!handleDynamicSteps()) {
    return; // Rester sur l'étape actuelle
  }

  // Passer à l'étape suivante
  const nextStepIndex = currentStep + 1;
  
  // Vérifier si on doit démarrer le planning
  if (nextStepIndex === formConfig.steps.findIndex(step => step.field === 'conditions') + 1) {
    startPlanning();
    return;
  }

  // Vérifier si on a terminé toutes les étapes
  if (nextStepIndex >= formConfig.steps.length) {
    confirmInscription();
    return;
  }

  // Afficher la question de l'étape suivante
  const nextStepConfig = formConfig.steps[currentStep];
  const question = getQuestionText(nextStepConfig, currentEleveIndex);
  
  setCurrentStep(nextStepIndex);
  addBotMessage(question);
  };

  //  first message 
   const messageFirst = () => {
    var index = 0;
     if (messages.length === 0 && index === 0) {
      addBotMessage("Bonjour ! Bienvenue sur notre plateforme d'inscription aux cours. Comment puis-je vous aider aujourd'hui ?");
      nextStep();
       index += 1;
    }
   }

  // Initialisation
  useEffect(() => {
     scrollToBottom();
  }, [messages]);

    messageFirst();

  // Rendu des inputs
  const renderInput = () => {
    if (planningPhase.active) {
      if (planningPhase.currentDay === null) {
        return (
          <div className="flex flex-wrap gap-2 mt-2">
            {DAYS.map(day => (
              <button
                key={day}
                onClick={() => handleDaySelection(day)}
                className={`px-4 py-2 rounded-lg ${
                  planningPhase.currentDay === day 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        );
      } else if (!planningPhase.startTime || !planningPhase.endTime) {
        const isStart = !planningPhase.startTime;
        return (
          <form onSubmit={(e) => {
            e.preventDefault();
            handleTimeInput(e.target.time.value, isStart);
          }} className="flex gap-2 mt-2">
            <input
              type="time"
              name="time"
              required
              className="border rounded-lg px-4 py-2 flex-1"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Valider
            </button>
          </form>
        );
      } else {
        return (
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => handleTimeInput('', true)} // Réinitialiser pour un nouveau jour
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Ajouter un autre jour
            </button>
            <button
              onClick={finalizePlanning}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg"
            >
              Terminer
            </button>
          </div>
        );
      }
    }

    if (addingMatiere) {
      return (
        <div className="flex gap-2 mt-2">
          <button
            onClick={() => handleMatiereResponse('oui')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Oui
          </button>
          <button
            onClick={() => handleMatiereResponse('non')}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg"
          >
            Non
          </button>
        </div>
      );
    }

    if (currentStep > 0 && currentStep <= formConfig.steps.length) {
      const currentStepConfig = formConfig.steps[currentStep - 1];

      if (currentStepConfig.type === 'options') {
        return (
          <div className="grid grid-cols-1 gap-2">
            {currentStepConfig.options.map(option => (
              <OptionButton
                key={option}
                text={option}
                onSelect={() => handleOptionSelect(option)}
              />
            ))}
          </div>
        );
      } else {
        return (
          <form onSubmit={handleSubmit} className="p-4 border-t">
            <div className="flex">
              <input
                type={currentStepConfig.type}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 border rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
               placeholder={`Entrez votre ${currentStepConfig.field}`}
                required
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-r-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Envoyer
              </button>
            </div>
          </form>
        );
      }
    }

    return null;
  };

  // Récapitulatif
  const confirmInscription = () => {
    addBotMessage("Merci pour votre inscription ! Voici un récapitulatif :");
    
    // Informations de base
    const basicFields = ['nom', 'prenom', 'adresse', 'email', 'telephone'];
    basicFields.forEach(field => {
      if (userData[field]) {
        addBotMessage(`${field}: ${userData[field]}`);
      }
    });

    // Informations sur les élèves
    if (userData.nombreEleves) {
      addBotMessage(`\nNombre d'élèves: ${userData.nombreEleves}`);
      if (userData.nomsEleves?.length) {
        addBotMessage(`Noms des élèves: ${userData.nomsEleves.join(', ')}`);
      }
    }

    // Classes et programmes
    if (userData.classes?.length) {
      addBotMessage("\nDétails par élève:");
      userData.classes.forEach((classe, index) => {
        addBotMessage(`Élève ${index + 1}:`);
        addBotMessage(`- Classe: ${classe}`);
        if (userData.programmes?.[index]) {
          addBotMessage(`- Programme: ${userData.programmes[index]}`);
        }
      });
    }

    // Matières
    if (userData.matieres?.length) {
      addBotMessage("\nMatières sélectionnées:");
      userData.matieres.forEach((matiere, index) => {
        addBotMessage(`${index + 1}. ${matiere}`);
      });
    }

    // Planning
    if (userData.planning?.length) {
      addBotMessage("\nPlanning des cours:");
      userData.planning.forEach((session, index) => {
        addBotMessage(`Session ${index + 1}: ${session.day} de ${session.start} à ${session.end}`);
      });
    }

    // Autres informations
    if (userData.commentConnu) {
      addBotMessage(`\nComment nous avez-vous connu: ${userData.commentConnu}`);
    }
    if (userData.montant) {
      addBotMessage(`Montant: ${userData.montant}€`);
    }
    if (userData.dateDebut) {
      addBotMessage(`Date de démarrage: ${userData.dateDebut}`);
    }
    if (userData.conditions) {
      addBotMessage(`Conditions générales acceptées: ${userData.conditions}`);
    }

    addBotMessage("\nNous vous contacterons bientôt pour finaliser votre inscription. A bientôt !");
    setCurrentStep(-1);
  };

  return (
    <div className="flex flex-col h-[600px] max-w-md mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="bg-blue-600 text-white p-4">
        <h2 className="text-xl font-semibold">Assistant d'Inscription</h2>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <Message 
              key={index} 
              text={message.text} 
              isUser={message.isUser} 
            />
          ))}
          
          
          <div ref={messagesEndRef} />
            {currentStep > 0 && currentStep <= formConfig.steps.length && 
                  planningPhase.active && 
                  renderInput()}

            {currentStep > 0 && currentStep <= formConfig.steps.length && 
                  formConfig.steps[currentStep - 1].type === 'options' && 
                  renderInput()}
        </div>
      </div>
        {currentStep > 0 && currentStep <= formConfig.steps.length && 
                formConfig.steps[currentStep - 1].type !== 'options' &&  !planningPhase.active   &&
                renderInput()}
    </div>
  );
};

export default Chatbot;
// src/components/Chatbot.jsx
import { useState, useEffect, useRef } from 'react';
import Message from './Message';
import OptionButton from './OptionButton';
import { formConfig } from '../lib/config';


const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [userData, setUserData] = useState({
    nombreEleves: '',
    nomsEleves: '',
    commentConnu: '',
    classe: '',
    programme: '',
    matiere: '',
    planning: [],
    montant: '',
    dateDebut: '',
    conditions: '',
    // Données existantes
    nom: '',
    prenom: '',
    adresse: '',
    email: '',
    telephone: ''
  });

  // Nouveaux états pour gérer les multiples classes/programmes/matières
  const [currentEleveIndex, setCurrentEleveIndex] = useState(0);
//   const [currentNEleve, setcurrentNEleve] = useState(0);
  const [matieres, setMatieres] = useState([]);
  const [addingMatiere, setAddingMatiere] = useState(false);
  
  const [currentPlanningIndex, setCurrentPlanningIndex] = useState(0);
  const [selectedDays, setSelectedDays] = useState([]);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
   const [planningPhase, setPlanningPhase] = useState({
    active: false,
    currentDay: null,
    startTime: '',
    endTime: '',
    addingAnother: false,
    completedSessions: []
  });
  
  const messagesEndRef = useRef(null);



  useEffect(() => {
    if (messages.length === 0) {
      addBotMessage("Bonjour ! Bienvenue sur notre plateforme d'inscription aux cours. Comment puis-je vous aider aujourd'hui ?");
      nextStep();
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startPlanning = () => {
    setPlanningPhase({
      active: true,
      currentDay: null,
      startTime: '',
      endTime: '',
      addingAnother: false,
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
      setPlanningPhase(prev => ({
        ...prev,
        endTime: time
      }));
      addUserMessage(time);
      
      // Créer la session complète
      const newSession = {
        day: planningPhase.currentDay,
        start: planningPhase.startTime,
        end: time
      };
      
      setPlanningPhase(prev => ({
        ...prev,
        completedSessions: [...prev.completedSessions, newSession],
        currentDay: null,
        startTime: '',
        endTime: ''
      }));
      
      addBotMessage(`Session enregistrée: ${newSession.day} de ${newSession.start} à ${newSession.end}`);
      
      if (planningPhase.completedSessions.length < 4) {
        addBotMessage("Souhaitez-vous ajouter un autre jour de cours ? (oui/non)");
        setPlanningPhase(prev => ({
          ...prev,
          addingAnother: true
        }));
      } else {
        finalizePlanning();
      }
    }
  };

  const handleAddAnotherResponse = (response) => {
    if (response.toLowerCase() === 'oui') {
      addUserMessage('oui');
      startPlanning();
    } else {
      addUserMessage('non');
      finalizePlanning();
    }
  };


  const finalizePlanning = () => {
    setUserData(prev => ({
      ...prev,
      planning: planningPhase.completedSessions
    }));
    
    addBotMessage("Votre planning a bien été enregistré.");
    setPlanningPhase({
      active: false,
      currentDay: null,
      startTime: '',
      endTime: '',
      addingAnother: false,
      completedSessions: []
    });
    nextStep(); // Passe à l'étape suivante après le planning
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addBotMessage = (text) => {
    setMessages(prev => [...prev, { text, isUser: false }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { text, isUser: true }]);
  };

  const nextStep = () => {
    if (currentStep < formConfig.steps.length) {
      const step = formConfig.steps[currentStep];
      console.log(step);
      
       // Si c'est l'étape avant le planning
      if (step.field === 'conditions') {
        addBotMessage(step.question);
        setCurrentStep(currentStep + 1);
        startPlanning(); // Démarrer le processus de planning
        return;
      }

      if (step.field === 'commentConnu') {
        addBotMessage(step.question);
        setCurrentStep(currentStep + 1);
        return;
      }

       // Gestion des classes/programmes par élève
    if (currentStep === formConfig.steps.findIndex(step => step.field === 'classes')) {
        if (currentEleveIndex < userData.nombreEleves - 1) {
         addBotMessage(step.question(currentEleveIndex));
         setCurrentEleveIndex(currentEleveIndex + 1);
         if(currentEleveIndex === userData.nombreEleves - 1){
            setCurrentStep(currentStep + 1);
         }
         
        return; // Reste sur la même étape pour le prochain élève
      } else {
        setCurrentEleveIndex(0); // Réinitialise pour les matières
      }
    }


     // Gestion des matières
    if (currentStep === formConfig.steps.findIndex(step => step.special === 'matieres')) {
      if (matieres.length === 0 || addingMatiere) {
        if (matieres.length >= 5) {
          addBotMessage("Vous avez atteint le maximum de 5 matières.");
          setAddingMatiere(false);
          setCurrentStep(currentStep + 1);
          return;
        }
        setAddingMatiere(false);
        return; // Reste sur la sélection de matière
      } else {
        addBotMessage("Souhaitez-vous ajouter une autre matière ? (oui/non)");
        setAddingMatiere(true);
        return;
      }
    }

   addBotMessage(step.question);
   setCurrentStep(currentStep + 1);

    setCurrentStep(prev => {
      if (prev < formConfig.steps.length - 1) {
        return prev + 1;
      }
      return prev;
    });

    } else {
      confirmInscription();
    }
  };



  const savePlanning = () => {
    if (selectedDays.length === 0 || !startTime || !endTime) {
      addBotMessage("Veuillez sélectionner au moins un jour et des heures valides.");
      return;
    }

    const newPlanning = {
      jours: [...selectedDays],
      debut: startTime,
      fin: endTime
    };

    setUserData(prev => ({
      ...prev,
      planning: [...prev.planning, newPlanning]
    }));

    addUserMessage(`Planning: ${selectedDays.join(', ')} de ${startTime} à ${endTime}`);
    setSelectedDays([]);
    setStartTime('');
    setEndTime('');
    setCurrentPlanningIndex(currentPlanningIndex + 1);

    if (currentPlanningIndex < 4 && userData.planning.length < 4) {
      addBotMessage("Souhaitez-vous ajouter un autre créneau horaire ? (max 5)");
      setCurrentStep(formConfig.steps.length + 2); // Étape de confirmation pour un autre planning
    } else {
      nextStep();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() && currentStep <= formConfig.steps.length) return;
    
    const currentField = formConfig.steps[currentStep - 1]?.field;
    const currentType = formConfig.steps[currentStep - 1]?.type;
    
    // Validation
    if (currentType === 'options') {
      const selectedOption = formConfig.steps[currentStep - 1].options.find(
        opt => opt.split(' - ')[0] === inputValue
      );
      
      if (!selectedOption) {
        addBotMessage("Veuillez sélectionner une option valide.");
        return;
      }
    }
    
    if (formConfig.steps[currentStep - 1]?.validation) {
      const validationResult = formConfig.steps[currentStep - 1].validation(inputValue);
      if (validationResult !== true) {
        addBotMessage(validationResult);
        return;
      }
    }
    
    if (currentField) {
      setUserData(prev => ({
        ...prev,
        [currentField]: inputValue
      }));
      addUserMessage(inputValue);
    }
    
    setInputValue('');
    nextStep();
  };

 
  const handleOptionSelect = (value) => {
    const currentStepConfig = formConfig.steps[currentStep - 1];
    
    if (currentStepConfig.dynamic) {
      // Pour classes et programmes
      const field = currentStepConfig.field;
      const newValue = [...(userData[field] || [])];
      newValue[currentEleveIndex] = value.split(' - ')[0];
      
      setUserData(prev => ({
        ...prev,
        [field]: newValue
      }));
    } else if (currentStepConfig.special === 'matieres') {
      // Pour matières
      const newMatiere = value.split(' - ')[0];
      setMatieres(prev => [...prev, newMatiere]);
    } else {
      // Pour les autres options
      setUserData(prev => ({
        ...prev,
        [currentStepConfig.field]: value.split(' - ')[0]
      }));
    }

    addUserMessage(value);
    setInputValue('');
    nextStep();
  };


    const handleMatiereResponse = (response) => {
    addUserMessage(response);
    
    if (response.toLowerCase() === 'oui') {
      setAddingMatiere(false);
      // Re-affiche la question pour ajouter une matière
      addBotMessage(formConfig.steps.find(step => step.special === 'matieres').question);
    } else {
      setAddingMatiere(false);
      // Enregistre les matières et passe à l'étape suivante
      setUserData(prev => ({
        ...prev,
        matieres: matieres
      }));
      setCurrentStep(currentStep + 1);
      nextStep();
    }
  };

  const handlePlanningResponse = (response) => {
    if (response.toLowerCase() === 'oui') {
      setCurrentStep(formConfig.steps.length + 1); // Retour à la sélection des jours
      addBotMessage(formConfig.planningSteps[0].question);
    } else {
      nextStep();
    }
  };

  const confirmInscription = () => {
    addBotMessage("Merci pour votre inscription ! Voici un récapitulatif :");
    
    // Afficher les données de base
    const basicFields = ['nom', 'prenom', 'adresse', 'email', 'telephone', 'nombreEleves', 'nomsEleves', 'commentConnu'];
    basicFields.forEach(field => {
      if (userData[field]) {
        addBotMessage(`${field}: ${userData[field]}`);
      }
    });

    // Afficher les classes et programmes par élève
    if (userData.classes && userData.classes.length > 0) {
      addBotMessage("\nDétails par élève:");
      userData.classes.forEach((classe, index) => {
        addBotMessage(`Élève ${index + 1}:`);
        addBotMessage(`- Classe: ${classe}`);
        if (userData.programmes && userData.programmes[index]) {
          addBotMessage(`- Programme: ${userData.programmes[index]}`);
        }
      });
    }

    // Afficher les matières
    if (matieres.length > 0) {
      addBotMessage("\nMatières sélectionnées:");
      matieres.forEach((matiere, index) => {
        addBotMessage(`${index + 1}. ${matiere}`);
      });
    }

    // ... (afficher le planning et autres données)

    addBotMessage("\nNous vous contacterons bientôt pour finaliser votre inscription. A bientôt !");
    setCurrentStep(-1);
  };


 const renderPlanningInput = () => {
    if (!planningPhase.active) return null;

    if (planningPhase.addingAnother) {
      return (
        <div className="flex gap-2 mt-2">
          <button
            onClick={() => handleAddAnotherResponse('oui')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Oui
          </button>
          <button
            onClick={() => handleAddAnotherResponse('non')}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg"
          >
            Non
          </button>
        </div>
      );
    }

    if (!planningPhase.currentDay) {
      return (
        <div className="flex flex-wrap gap-2 mt-2">
          {['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'].map(day => (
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
    }

    if (!planningPhase.startTime) {
      return (
        <form onSubmit={(e) => {
          e.preventDefault();
          handleTimeInput(e.target.time.value, true);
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
    }

    if (!planningPhase.endTime) {
      return (
        <form onSubmit={(e) => {
          e.preventDefault();
          handleTimeInput(e.target.time.value, false);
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
    }

    return null;
  };


    const renderInput = () => {
        // console.log(currentStep);

        
    if (currentStep === formConfig.steps.length + 1) {
      // Sélection des jours pour le planning
      return (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"].map(day => (
              <button
                key={day}
                onClick={() => handleDaySelection(day)}
                className={`px-3 py-1 rounded-full text-sm ${
                  selectedDays.includes(day) 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="border rounded px-3 py-1"
              placeholder="Heure de début"
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="border rounded px-3 py-1"
              placeholder="Heure de fin"
            />
            <button
              onClick={savePlanning}
              className="bg-blue-600 text-white px-3 py-1 rounded"
            >
              Valider
            </button>
          </div>
        </div>
      );
    } else if (addingMatiere) {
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
    } else if (currentStep === formConfig.steps.length + 2) {
      // Confirmation pour un autre planning
      return (
        <div className="flex gap-2">
          <button
            onClick={() => handlePlanningResponse('oui')}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Oui
          </button>
          <button
            onClick={() => handlePlanningResponse('non')}
            className="bg-gray-200 text-gray-800 px-3 py-1 rounded"
          >
            Non
          </button>
        </div>
      );
    } else if (currentStep > 0 && currentStep <= formConfig.steps.length) {
      const currentStepConfig = formConfig.steps[currentStep - 1];
    //    console.log("elm", currentStepConfig);

       let question = currentStepConfig.question;
    
    if (typeof question === 'function' && currentStepConfig.dynamic) {
      question = question(currentEleveIndex);
    }
       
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
          {planningPhase.active ? renderPlanningInput() : null}
          {currentStep > 0 && currentStep <= formConfig.steps.length && 
        formConfig.steps[currentStep - 1].type === 'options' && 
        renderInput()}
        </div>
      </div>
      
      {currentStep > 0 && currentStep <= formConfig.steps.length && 
        formConfig.steps[currentStep - 1].type !== 'options' && 
        renderInput()}
    </div>
  );
};

export default Chatbot;




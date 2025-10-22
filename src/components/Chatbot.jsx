import { useState, useEffect, useRef, useCallback } from 'react';
import OptionButton from './OptionButton';
import EditableMessage from './EditableMessage';
import { Button } from '@radix-ui/themes';
import { Loader, Send, } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import TypingIndicator from './TypingIndicator';
import Tablerecapitulatif from './Tablerecapitulatif';
import { submitDonnees } from '../lib/config';
import ForfaitOption from './ForfaitOption';
import { toast, ToastContainer } from 'react-toastify';

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

const Chatbot = () => {
  // États principaux
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const messagesEndRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Données utilisateur
  const [userData, setUserData] = useState({
    nom: '',
    adresse: '',
    pays: '',
    email: '',
    telephone: '',
    nombreEleves: '',
    nomsEleves: [],
    commentConnu: '',
    classes: [],
    programmes: [],
    forfait: [],
    matieres: [],
    planning: [],
    montant: '',
    remarques: '',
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
    completedSessions: []
  });

  const [ouiUsx , setOuiUsx] = useState(false);
  const [ouiUsx1 , setOuiUsx1] = useState(false);
  const [myPlannig , setMyplannig] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showTab, setShowTab] = useState(false);
  const [nbmatier, setNbmatier] = useState(0);
  const [nbforfait, setNbforfait] = useState(0);
  const [nbdynamic, setNbdynamic] = useState(0);
  const [loading, setLoading] = useState(false);

  // Configuration des étapes du formulaire
  const formConfig = {
    steps: [
      { question: "Pour commencer, quel est votre nom complet (Prénom et Nom) ?", field: 'nom', type: 'text' },
      { question: "Bien. Maintenant, quel est votre pays ?", field: 'pays', type: 'options', options: ['Senegal', 'Mauritanie', 'Autres'] },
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
          "Affichages flyers",
          "Bouche à oreille",
          "Panneau publicitaire",
          "Site",
          "Réseaux sociaux",
          "Radio",
          "TV",
          "parrainage",
          "Revenant",
          "autres"
        ]
      },
       {
        question: "Quelle type de forfait souhaitez-vous choisir ?",
        field: 'forfait',
        type: 'options',
        options: [
         {type:"6h", nbJour: 1 , nbHeure:"d'1h30"}, 
         {type:"8h", nbJour: 1 , nbHeure:"de 2h"}, 
         {type:"12h", nbJour: 2 , nbHeure:"d'1h30"}, 
         {type:"16h", nbJour:2 , nbHeure:"de 2h"}, 
         {type: "18h", nbJour:3 , nbHeure:"d'1h30"}, 
         {type:"24h", nbJour:3 , nbHeure:"de 2h"},
         {type:"24h", nbJour:4 , nbHeure:"d'1h30"},
         {type:"30h", nbJour:5 , nbHeure:"d'1h30"}, 
         {type:"32h", nbJour:4 , nbHeure:"de 2h"}, 
         {type:"36h", nbJour:6 , nbHeure:"d'1h30"}, 
         {type:"40h", nbJour:5 , nbHeure:"de 2h"}, 
         {type:"48h", nbJour:6 , nbHeure:"de 2h"}
        ],
        special: 'forfait'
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
          return names.length === parseInt(userData.nombreEleves) || `Veuillez entrer exactement ${userData.nombreEleves} noms séparés par des virgules`;
        },
        transform: (value) => value.split(',').map(name => name.trim()).filter(name => name)
      },
      {
        question: (index) => `Quelle est la classe de l'élève ${userData.nomsEleves[index] || index + 1} ?`,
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
        question: (index) => { 
           return  `Quel programme pour l'élève ${userData.nomsEleves.length > index ? userData.nomsEleves[index]: userData.nomsEleves[0] || index + 1} ?`
          },
        field: 'programmes',
        type: 'options',
        options: [
          "Sénégalais",
          "Mauritanien",
          "Francais",
          "Americain",
          "Bilingue",
          "Trilingue",
          "Alphabetisation"
        ],
        dynamic: true
      },
      {
        question: "Quelle matière souhaitez-vous ajouter ?",
        field: 'matieres',
        type: 'options',
        options: [
          "Anglais",
          "Espagnol",
          "Francais",
          "HG",
          "Mathematiques",
          "PC",
          "Philosophie",
          "SVT",
          "Arabe",
          "autres Langues",
          "Enseignement Elementaire",
          "Mathematiques Financieres",
          "Economie",
          "Général",
          "Comptabilité",
          "Communication Français",
          "Communication Anglais",
          "Autres"
        ],
        special: 'matieres'
      },
      //  {
      //   question: "Quelle est la date de démarrage souhaitée ? (JJ/MM/AAAA)",
      //   field: 'dateDebut',
      //   type: 'date',
      //    validation: (value) => {
      //     // Format de date JJ/MM/AAAA
      //     const date = new Date(value).toLocaleDateString('fr-FR');
      //     const re = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/;
      //     return re.test(date) || "Format de date invalide (JJ/MM/AAAA)";
      //   }     
      // },
      {
        question: "Le montant suggéré par le conseiller ?",
        field: 'montant',
        type: 'number',
        validation: (value) => value > 0 || "Le montant doit être supérieur à 0"
      },
     {
        question: "Avez-vous une remarque particuliére ?",
        field: 'remarque',
        type: 'text',
      },
      {
        question: "Acceptez-vous <a style='color:#F6BA4B' className='text-yellow-500' href='https://jangalma.net/conditions-generales-de-vente/' target='_blank'>nos conditions de vente</a> ?",
        field: 'conditions',
        type: 'options',
        options: ["Oui", "Non"]
      },
       {
        question: "Vous validez les données saisies ?",
        field: 'conditions',
        type: 'options',
        options: ["Oui", "Non"]
      }
    ]
  };

  
  const success = (m) => {
    toast.success(m, {
      position: 'top-right',
    });
  };
  const errorE = (m) => {
    toast.error(m, {
      position: 'top-right',
    });
  };

  // Fonctions utilitaires
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const addBotMessage = useCallback((text) => {
    setMessages(prev => [...prev, { text, isUser: false }]);
  }, []);

  const addUserMessage = useCallback((text, isEdited = false) => {
  setMessages(prev => [...prev, { 
    text, 
    isUser: true,
    isEdited 
  }]);
}, []);

const updateUserDataFromMessage = useCallback((messageId, newText) => {
  // Trouver le message correspondant
  const message = messages[messageId];
  if (!message || !message.isUser) return;
  

  // Calculer l'étape correspondante
  let stepIndex = 0;
  let messageCount = 0;
  
  // Parcourir toutes les étapes pour trouver celle qui correspond au message
  for (let i = 0; i < formConfig.steps.length; i++) {
    // Chaque étape a 2 messages : question du bot + réponse de l'utilisateur
    if (messageCount === messageId) {
      stepIndex = i;
      break;
    }
    messageCount += 2;
  }

  const stepConfig = formConfig.steps[stepIndex - 1];
  if (!stepConfig) return;

  console.log("stepConfig" , stepConfig);
  

  // Fonction pour transformer la valeur si nécessaire
  const transformValue = (value) => {
    return stepConfig.transform ? stepConfig.transform(value) : value;
  };

  // Mise à jour des userData
  setUserData(prev => {
    // Cas des étapes dynamiques (classes, programmes)
    if (stepConfig.dynamic) {
      const newArray = [...prev[stepConfig.field]];
      const transformedValue = transformValue(newText);
      newArray[currentEleveIndex] = Array.isArray(transformedValue) 
        ? transformedValue[0] 
        : transformedValue;
      
      return { 
        ...prev, 
        [stepConfig.field]: newArray 
      };
    }

    if (stepConfig.special === 'matieres') {
        return {
          ...prev,
          matieres: prev.matieres.map((mat, i) => 
            i === prev.matieres.length - 1 ? newText : mat
          )
        };
      }

       if (stepConfig.special === 'forfait') {
        return {
          ...prev,
          forfait: prev.forfait.map((mat, i) => 
            i === prev.forfait.length - 1 ? newText : mat
          )
        };
      }

    // Cas des tableaux (nomsEleves, matieres)
    if (Array.isArray(prev[stepConfig.field])) {
      return {
        ...prev,
        [stepConfig.field]: transformValue(newText)
      };
    }

    // Cas standard
    return {
      ...prev,
      [stepConfig.field]: transformValue(newText)
    };
  });

  // Marquer le message comme modifié
  setMessages(prev => {
    const newMessages = [...prev];
    newMessages[messageId] = {
      ...newMessages[messageId],
      text: newText,
      isEdited: true
    };
    return newMessages;
  });
}, [messages, currentEleveIndex]);

  const getQuestionText = useCallback((stepConfig, index) => {
    if (!stepConfig.question) return '';
    if (typeof stepConfig.question === 'function') {
      return stepConfig.question(index);
    }
    return stepConfig.question;
  }, []);

 
  // Gestion du planning
  const startPlanning = useCallback(() => {
    setPlanningPhase({
      active: true,
      currentDay: null,
      startTime: '',
      // endTime: '',
      completedSessions: []
    });
    addBotMessage("Veuillez sélectionner un jour pour votre cours (lundi à dimanche):");
  }, [addBotMessage]);


   // Gestion des étapes dynamiques
  const handleDynamicSteps = useCallback(() => {
    const currentStepConfig = formConfig.steps[currentStep];
   
     if(currentEleveIndex  >= userData.nombreEleves - 1){
                  setNbdynamic(0);
                  setCurrentEleveIndex(0);
            }
    
    // Gestion des classes/programmes par élève
    if (currentStepConfig?.dynamic) {
      console.log("currentEleveIndex" , currentEleveIndex);
      console.log("userData" , userData.nombreEleves);

      if (currentEleveIndex < parseInt(userData.nombreEleves) - 1) {
        const nextIndex = currentEleveIndex + 2;
        setCurrentEleveIndex(nextIndex);
        const nextQuestion = getQuestionText(currentStepConfig, nextIndex - 1);
        addBotMessage(nextQuestion);
        return false; // Ne pas passer à l'étape suivante
      }else{
        setNbdynamic(0);
        setCurrentEleveIndex(0); // Réinitialiser pour les prochaines étapes
        return true;
      }
    }

    // Gestion des matières
    if (currentStepConfig?.special === 'matieres') {
       if(ouiUsx){
        return true;
      }

      if(nbmatier === 0 ){
        addBotMessage("Souhaitez-vous ajouter une autre matière ? (oui/non)");
        setAddingMatiere(true);
        return false;
      }

      if (userData.matieres.length === 0) {
        addBotMessage(currentStepConfig.question);
        return false;
      }
      
      if (userData.matieres.length >= 5) {
        addBotMessage("Vous avez atteint le maximum de 5 matières.");
        return true;
      }
      
      if (addingMatiere) {
        return false;
      }

     

      
      addBotMessage("Souhaitez-vous ajouter une autre matière ? (oui/non)");
      setAddingMatiere(true);
      return false;
    }
    
    // Gestion des matières
    if (currentStepConfig?.special === 'forfait') {
        console.log("currentStepConfig" , nbforfait);
       if(ouiUsx1){
        return true;
      }
    
      if(nbforfait === 0 ){
        addBotMessage("Souhaitez-vous ajouter une autre forfait ? (oui/non)");
        setAddingMatiere(true);
        return false;
      }

      if (userData.forfait.length === 0) {
        addBotMessage(currentStepConfig.question);
        return false;
      }

      
      if (userData.forfait.length >= 3) {
        addBotMessage("Vous avez atteint le maximum de 3 forfait.");
        return true;
      }
      
      if (addingMatiere) {
        return false;
      }
      
      addBotMessage("Souhaitez-vous ajouter une autre forfait ? (oui/non)");
      setAddingMatiere(true);
      return false;
    }

    return true; // Passer à l'étape suivante normalement
  }, [currentStep, currentEleveIndex, userData, addingMatiere, addBotMessage, getQuestionText]);


    // Récapitulatif
  const confirmInscription = useCallback(() => {
    addBotMessage("Merci pour votre inscription ! Voici un récapitulatif :");
    setShowTab(true);
    // Informations de base
    // const basicFields = ['nom', 'prenom', 'adresse', 'email', 'telephone'];
    // basicFields.forEach(field => {
    //   if (userData[field]) {
    //     addBotMessage(`${field.charAt(0).toUpperCase() + field.slice(1)}: ${userData[field]}`);
    //   }
    // });

    //  // Matières
    // if (userData.forfait?.length) {
    //   addBotMessage("\nForfait sélectionnées:");
    //   userData.forfait.forEach((forfai, index) => {
    //     addBotMessage(`Forfait. ${forfai}`);
    //   });
    // }

    // // Informations sur les élèves
    // if (userData.nombreEleves) {
    //   addBotMessage(`\nNombre d'élèves: ${userData.nombreEleves}`);
    //   if (userData.nomsEleves?.length) {
    //     addBotMessage(`Noms des élèves: ${userData.nomsEleves.join(', ')}`);
    //   }
    // }

    // // Classes et programmes
    // if (userData.classes?.length) {
    //   addBotMessage("\nDétails par élève:");
    //   userData.classes.forEach((classe, index) => {
    //     addBotMessage(`Élève ${index + 1}: ${userData.nomsEleves[index] || ''}`);
    //     addBotMessage(`- Classe: ${classe}`);
    //     if (userData.programmes?.[index]) {
    //       addBotMessage(`- Programme: ${userData.programmes[index]}`);
    //     }
    //   });
    // }

    // // Matières
    // if (userData.matieres?.length) {
    //   addBotMessage("\nMatières sélectionnées:");
    //   userData.matieres.forEach((matiere, index) => {
    //     addBotMessage(`${index + 1}. ${matiere}`);
    //   });
    // }

    // // Planning
    // if (userData.planning?.length) {
    //   addBotMessage("\nPlanning des cours:");
    //   userData.planning.forEach((session, index) => {
    //     addBotMessage(`Session ${index + 1}: ${session.day} de ${session.start} à ${session.end}`);
    //   });
    // }

    // // Autres informations
    // if (userData.commentConnu) {
    //   addBotMessage(`\nComment nous avez-vous connu: ${userData.commentConnu}`);
    // }
    // if (userData.montant) {
    //   addBotMessage(`Montant: ${userData.montant}€`);
    // }
    // if (userData.dateDebut) {
    //   addBotMessage(`Date de démarrage: ${userData.dateDebut}`);
    // }
    // if (userData.conditions) {
    //   addBotMessage(`Conditions générales acceptées: ${userData.conditions}`);
    // }

    // attendre 2 secondes avant de passer à l'étape suivante
      setTimeout(() => {
        addBotMessage("\nNous vous contacterons bientôt pour finaliser votre inscription. A bientôt !");
      }, 5000);


    setCurrentStep(-1);
  }, [userData, addBotMessage]);



   const sendDataUser = async () => {
    setLoading(true);
    const planning = userData.planning.map(session => `${session.day} à ${session.start}`).join(", ");
       const data = {
           name:  userData.nom,
           phone: userData.telephone,
           adress: userData.adresse,
           pays: userData.pays,
           mail: userData.email,
           typeforfait: userData.forfait.join(", "),
           niveau1: userData.classes.join(", "),
           matiere1: userData.matieres.join(", "),
           nbeleve: userData.nombreEleves,
           remarque: userData.commentConnu,
           canalRP: userData.commentConnu,
           pe: userData.programmes.join(", "),
           nomEleve: userData.nomsEleves.join(", "),
           planning: planning,
           debut: userData.dateDebut,
           montant: userData.montant,
           conditions: userData.conditions
       }
      
       const json = JSON.stringify(data);
       console.log(json);
       
       const rest = await submitDonnees(json);
       console.log(rest);
         if(rest?.status === true ){
          success("Votre inscription a bien été enregistré. Veillez passé au paiement.");
            // window.open(rest?.data, '_blank');
          safeRedirectTo(rest?.data);
           setLoading(true);
          //  handleOpenInNewTab(rest?.data);
          setInterval(() => {
            setLoading(false);
          }, 2000);
          }else{
            errorE(rest?.data+"! Veuillez cliquer sur Recommencer pour recommencer l'inscription.");
          }
   }


   function safeRedirectTo(url) {
    try {
        // Vérifier si l'URL est valide
        new URL(url);
        window.open(url, '_blank');
    } catch (error) {
        console.error('URL invalide:', url);
        alert('L\'URL fournie n\'est pas valide');
         errorE("! Veuillez cliquer sur Recommencer pour recommencer l'inscription.");
    }
}


    // Gestion du flux principal
  const nextStep = useCallback(() => {
    const nextStepIndex = currentStep + 1;
    
    
    // Vérifier si on a terminé toutes les étapes
    if (nextStepIndex >= formConfig.steps.length) {
      confirmInscription();
      return;
    }

    // D'abord gérer les étapes dynamiques
    if (!handleDynamicSteps()) {
      return; // Rester sur l'étape actuelle
    }

    // Passer à l'étape suivante
    
    // Vérifier si on doit démarrer le planning
    if (nextStepIndex === formConfig.steps.findIndex(step => step.field === 'montant') + 1) {
      startPlanning();
      return;
    }

    
    // Afficher la question de l'étape suivante
    const nextStepConfig = formConfig.steps[nextStepIndex];
    const question = getQuestionText(nextStepConfig, currentEleveIndex);
    
    setCurrentStep(nextStepIndex);
    addBotMessage(question);
  },[currentStep, currentEleveIndex, handleDynamicSteps, startPlanning, getQuestionText, addBotMessage, confirmInscription]);


  const handleDaySelection = useCallback((day) => {
    setPlanningPhase(prev => ({
      ...prev,
      currentDay: day
    }));
    addUserMessage(day);
    addBotMessage(`Vous avez choisi ${day}. À quelle heure souhaitez-vous commencer le cours ? (HH:MM)`);
  }, [addBotMessage, addUserMessage]);

  const handleTimeInput = useCallback((time, isStartTime) => {
  // if (isStartTime) {
    setPlanningPhase(prev => ({
      ...prev,
      startTime: time
    }));

  // } else {
    const newSession = {
      day: planningPhase.currentDay,
      start: time,
    };
    
    const newSessions = [...planningPhase.completedSessions, newSession];
    
    setPlanningPhase({
      currentDay: null,
      startTime: '',
      completedSessions: newSessions,
      active: true // On reste en mode planning pour demander si besoin d'ajouter plus
    });
    
    addUserMessage(time);
    addBotMessage(`Session enregistrée: ${newSession.day} à ${newSession.start}`);
    
    // Après 2 sessions enregistrées, on demande si on veut en ajouter plus
    // if (newSessions.length >= 1) {
      addBotMessage("Souhaitez-vous ajouter un autre jour de cours ? (oui/non)");
      setMyplannig(prev => [...prev, ...planningPhase.completedSessions, newSession]);
      // Pas besoin de changer currentDay ici
    // } else {
    //   // On continue avec le prochain jour
    //   addBotMessage("Veuillez sélectionner un jour pour votre cours (lundi à dimanche):");
    // }
  // }
}, [planningPhase, addBotMessage, addUserMessage]);

  const finalizePlanning = useCallback(() => {
    setMyplannig(prev => [...prev, ...planningPhase.completedSessions]);
    console.log("myplannig", myPlannig);
    
    setUserData(prev => ({
      ...prev,
      planning: myPlannig
    }));
    addBotMessage("Votre planning a bien été enregistré.");
    setPlanningPhase(prev => ({
      ...prev,
      active: false
    }));
    const nextStepIndex = currentStep + 1;
    const nextStepConfig = formConfig.steps[nextStepIndex];
    const question = getQuestionText(nextStepConfig, currentEleveIndex);
    
    setCurrentStep(nextStepIndex);
    addBotMessage(question);
  }, [planningPhase.completedSessions, addBotMessage]);

  // Fonction pour gérer la réponse "oui/non" pour ajouter plus de sessions
const handlePlanningResponse = useCallback((response) => {
  addUserMessage(response);
  
  if (response.toLowerCase() === 'oui') {
    console.log("myplannig", myPlannig);
    startPlanning();
  } else {
    finalizePlanning();
  }
}, [addBotMessage, addUserMessage, finalizePlanning, startPlanning]);

  // Gestion des réponses
  const handleOptionSelect = useCallback((value) => {
    if (currentStep >= formConfig.steps.length) return;
  
  const currentStepConfig = formConfig.steps[currentStep];
  if (!currentStepConfig) return;

    const fieldValue = value.split(' - ')[0];
    
          if(currentEleveIndex + 1  >= userData.nombreEleves - 1){
                  setNbdynamic(0);
                  setCurrentEleveIndex(0);
            }
      console.log(fieldValue);
      
      if (currentStepConfig.field === 'conditions') {
         if(fieldValue === 'Non'){
           addBotMessage("Merci de nous avoir contacté.");
           setTimeout(() => {
             window.location.reload();
           }, 3000);
           return;
         }
      }


    // Mise à jour des données utilisateur
    setUserData(prev => {
      if (currentStepConfig.dynamic) {
        const newArray = [...(prev[currentStepConfig.field] || [])];
        newArray[currentEleveIndex] = fieldValue;
        return { ...prev, [currentStepConfig.field]: newArray };
      }

      if (currentStepConfig.special === 'matieres') {
        setNbmatier(nbmatier + 1);
        return { ...prev, matieres: [...prev.matieres, fieldValue] };
      }

      if (currentStepConfig.special === 'forfait') {
        setNbforfait(nbforfait + 1);
        return { ...prev, forfait: [...prev.forfait, fieldValue] };
      }
      
      return { ...prev, [currentStepConfig.field]: fieldValue };
    });

    addUserMessage(value);
    setInputValue('');
    nextStep();
  }, [currentStep, currentEleveIndex, addUserMessage, nextStep]);

  const handleMatiereResponse = useCallback((response) => {
    addUserMessage(response);
    const matieres = formConfig.steps[currentStep].special === 'matieres';
    
    if (response.toLowerCase() === 'oui') {
      setAddingMatiere(false);
      if (matieres) {
        const matiereStep = formConfig.steps.find(step => step.special === 'matieres');
        addBotMessage(matiereStep.question);
      }else{
        const matiereStep = formConfig.steps.find(step => step.special === 'forfait');
        addBotMessage(matiereStep.question);
      }
    } else {
      setAddingMatiere(false);
      if (matieres) {
       setOuiUsx(true);
       setNbmatier(0);
      }else{
       setOuiUsx1(true);
       setNbforfait(0);
      }
       const nextStepIndex = currentStep + 1;
       const nextStepConfig = formConfig.steps[nextStepIndex];
       const question = getQuestionText(nextStepConfig, currentEleveIndex);
    
      setCurrentStep(nextStepIndex);
      addBotMessage(question);
    }
  }, [addBotMessage, addUserMessage, nextStep]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (currentStep >= formConfig.steps.length) return;
  
    const currentStepConfig = formConfig.steps[currentStep];
    if (!currentStepConfig) return;
    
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
    
    console.log(value);
    

    addUserMessage(inputValue);
    setInputValue('');
    nextStep();
  }, [currentStep, inputValue, addBotMessage, addUserMessage, nextStep]);




  // Initialisation
  useEffect(() => {
      scrollToBottom();
  }, [messages, scrollToBottom, isTyping]);

  useEffect(() => {
    if (!isInitialized && messages.length === 0) {
      addBotMessage("Bonjour ! Bienvenue sur notre plateforme d'inscription.");
      const firstStep = formConfig.steps[0];
      if (formConfig.steps.length > 0) {
        addBotMessage(firstStep.question);
      }
      setIsInitialized(true);
    }
  }, [isInitialized, messages.length, addBotMessage]);

  // Rendu des inputs
  const renderInput = () => {
    if (currentStep < 0) return null; // Inscription terminée

    // Vérification cruciale ajoutée ici
    if (currentStep >= formConfig.steps.length) {
      return null; // Ou retournez un message d'erreur approprié
    }

  

     // Gestion des réponses oui/non pour le planning
  if (planningPhase.active && planningPhase.completedSessions.length >= 1 && 
      !planningPhase.currentDay && !planningPhase.startTime) {
    return (
      <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
          <div className="flex items-end space-x-3">
        <Button
          onClick={() => handlePlanningResponse('oui')}
           className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Oui
        </Button>
        <button
          onClick={() => handlePlanningResponse('non')}
            className="p-3 bg-white hover:bg-gray-500 text-gray-800 rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Non
        </button>
      </div>
      </div>
    );
  }

    if (planningPhase.active) {
        
      if (planningPhase.currentDay === null) {
        return (
          <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
            {DAYS.map(day => (
              <Button
              key={day}
              onClick={() => handleDaySelection(day)}
              className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {day}
              </Button>
            ))}
            </div>
          </div>
        );
      } else if (!planningPhase.startTime) {
        const isStart = !planningPhase.startTime;
        return (
          <form onSubmit={(e) => {
            e.preventDefault();
            handleTimeInput(e.target.time.value, isStart);
          }} className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
          <div className="flex items-end space-x-3">
          <div className="flex-1 relative">
            <div className="flex items-end bg-white dark:bg-gray-700 rounded-full border border-gray-200 dark:border-gray-600 focus-within:border-yellow-500 transition-colors">

              <input
                type="time"
                name="time"
                required
                className="flex-1 px-4 py-3 bg-transparent text-gray-800 dark:text-gray-100 placeholder-gray-500 resize-none border-none outline-none rounded-full max-h-32"
                style={{ minHeight: '44px' }}
                />
            </div>
            </div>
             <Button
              type="submit"
              className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </form>
        );
      }
    }

    if (addingMatiere) {
      return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
          <div className="flex items-end space-x-3">
            <Button
              onClick={() => handleMatiereResponse('oui')}
               className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
              Oui
            </Button>
            <Button
              onClick={() => handleMatiereResponse('non')}
              className="p-3 bg-white hover:bg-gray-500 text-gray-800 rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
              Non
            </Button>
          </div>
        </div>
      );
    }

    const currentStepConfig = formConfig.steps[currentStep];
    
    if (!currentStepConfig) return null;

    if (currentStepConfig?.type === 'options' && currentStepConfig?.field === 'forfait') {
      return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2 max-h-[300px] overflow-y-auto">
          {currentStepConfig.options?.map((option, index) => (
            <ForfaitOption
              key={index}
              forfait={option}
              onSelect={() => handleOptionSelect(option.type)}
            />
          ))}
          </div>
        </div>
      );
    }

    if (currentStepConfig?.type === 'options') {
      return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2 max-h-[300px] overflow-y-auto">
          {currentStepConfig.options?.map(option => (
            <OptionButton
            key={option}
            text={option}
            onSelect={() => handleOptionSelect(option)}
            />
          ))}
          </div>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit} className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
        <div className="flex items-end space-x-3">
         <div className="flex-1 relative">
          <div className="flex items-end bg-white dark:bg-gray-700 rounded-full border border-gray-200 dark:border-gray-600 focus-within:border-yellow-500 transition-colors">
          <input
            type={currentStepConfig?.type}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 px-4 py-3 bg-transparent text-gray-800 dark:text-gray-100 placeholder-gray-500 resize-none border-none outline-none rounded-full max-h-32"
            placeholder={`Entrez votre ${currentStepConfig.field}`}
            required
            style={{ minHeight: '44px' }}
          />
          </div>
         </div>
          <Button
            type="submit"
            className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </form>
    );
  };
  

  const BtnRafrechie = () =>{
    return(
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-end space-x-3">
              <Button
                onClick={() => 
                window.location.reload()
                }
                className="p-3 bg-white hover:bg-gray-500 text-gray-800 rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                Recommencer
              </Button>
              <Button
                onClick={() => sendDataUser()}
                className="p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading  && <Loader   className="w-5 h-5 loader" /> } Valider
              </Button>
            </div>
          </div>
    )
  }

  return (
    <>
      
      <div className="flex-1 p-4 overflow-y-auto">
       <div className="space-y-4 pb-4">
            {messages.map((message, index) => (
              <EditableMessage
              key={index}
              text={message.text}
              isUser={message.isUser}
              messageId={index}
              isEdited={message.isEdited}
              onEdit={updateUserDataFromMessage}
              />
            ))}

           <AnimatePresence>
              <TypingIndicator isVisible={isTyping} />
            </AnimatePresence>

          {showTab  &&  <Tablerecapitulatif userData={userData} /> }


          <div ref={messagesEndRef} />
          </div>
        </div>
            {currentStep < formConfig.steps.length && planningPhase.active && 
                  renderInput()}

            {currentStep < formConfig.steps.length && formConfig.steps[currentStep ]?.type === 'options' && !planningPhase.active &&
                  renderInput()}
      
      { currentStep < formConfig.steps.length && formConfig.steps[currentStep]?.type !== 'options' &&  !planningPhase.active &&
                renderInput()}

        { currentStep === -1 && <BtnRafrechie />}

        <ToastContainer />
    </>
  );
};

export default Chatbot;



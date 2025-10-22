import { useState } from "react";
import { motion } from 'framer-motion';
import { Edit2, Save, X } from "lucide-react";
import { Button } from "@radix-ui/themes";
import { formatTime } from "../lib/utils";

const EditableMessage = ({ text, isUser, onEdit, messageId , isEdited }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(text);

  const handleSave = () => {
    onEdit(messageId, editedText);
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex items-start space-x-2 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
          {/* <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg> */}
           <img src="/assistant/logo-mini.png" className="w-4 h-4" alt="LMS" />
        </div>
      )}
    <div className="max-w-xs lg:max-w-md group">
        <motion.div
          className={`relative px-4 py-2 rounded-lg shadow-sm ${
            isUser 
              ? 'bg-yellow-100 dark:bg-yellow-500 ml-auto' 
              : 'bg-white dark:bg-gray-700'
          } ${isEditing ? 'ring-2 ring-yellow-500' : ''}`}
          style={{
            borderTopRightRadius: isUser ? '4px' : '12px',
            borderTopLeftRadius: isUser ? '12px' : '4px',
          }}
          animate={isEditing ? { 
            boxShadow: "0 0 0 2px rgba(34, 197, 94, 0.5)" 
          } : {}}
        >
        <div
            className={`absolute top-0 w-0 h-0 ${
              isUser
                ? 'right-[-6px] border-l-[6px] border-l-yellow-100 dark:border-l-yellow-500 border-r-0'
                : 'left-[-6px] border-r-[6px] border-r-white dark:border-r-gray-700 border-l-0'
            } border-t-[6px] border-b-[6px] border-t-transparent border-b-transparent`}
          />  

        {isEditing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center space-x-2 mb-2"
            >
              <Edit2 className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-yellow-500 font-medium">Editing...</span>
            </motion.div>
          )}

          {isEditing ? (
             <div className="space-y-2">
                  <input
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    className="w-full bg-transparent border-none outline-none p-0 text-sm text-gray-600 dark:text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSave();
                      } else if (e.key === 'Escape') {
                        handleSave();
                      }
                    }}
                    autoFocus
                  />
                <div className="flex items-center justify-between">
                 <div className="flex items-center space-x-2">
                    <Button
                        size="sm"
                        variant="ghost" 
                        onClick={handleSave}
                        className="text-xs text-yellow-500 hover:text-yellow-600 p-0 h-auto"
                        >
                      <Save className="w-3 h-3 mr-1" />
                        Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost" 
                      onClick={() => setIsEditing(false)}
                    className="text-xs text-gray-500 hover:text-gray-600 p-0 h-auto"
                    >
                        <X className="w-3 h-3 mr-1" />
                        Cancel
                    </Button>
                 </div>
               </div>
            </div>
          ) : (
            <>
               <p className={`text-sm ${isUser ? 'text-gray-800 dark:text-white' : 'text-gray-800 dark:text-gray-100'}`}>
                  {
                    isUser ? text : <span dangerouslySetInnerHTML={{ __html: text }} ></span>
                  }
                  
                {isEdited && <span className="text-xs text-gray-500 ml-1">(modifié)</span>}
              </p>
              {/* {isUser && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="absolute -top-4 left-[90%] opacity-0 group-hover:opacity-100 
                            bg-gray-200 rounded-full p-1 text-xs transition-opacity"
                  title="Modifier"
                >
                  ✏️
                </button>
              )} */}

               <div className="flex items-center justify-end mt-1 space-x-1">
                <span className={`text-xs ${isUser ? 'text-gray-600 dark:text-gray-200' : 'text-gray-500'}`}>
                  {formatTime(new Date())}
                </span>
                {isEdited && (
                  <span className={`text-xs ${isUser ? 'text-gray-600 dark:text-gray-200' : 'text-gray-500'}`}>
                    modifié
                  </span>
                )}
              </div>
            </>
          )}

           {isUser && !isEditing && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(true)}
              className="text-gray-600 dark:text-gray-300 absolute -top-8 right-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-6 w-6"
            >
              <Edit2 className="w-3 h-3" />
            </Button>
          )}
       </motion.div>
      </div>
    </motion.div>
  );
};

export default EditableMessage;